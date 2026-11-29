// Imóveis do MLS via Bridge API (RESO Web API).
// As chaves ficam só na Vercel (Settings → Environment Variables), nunca no código:
//   BRIDGE_TOKEN_MIAMI   + BRIDGE_DATASET_MIAMI   (dataset informado pela Bridge)
//   BRIDGE_TOKEN_STELLAR + BRIDGE_DATASET_STELLAR
// Sem chave, a lista volta vazia e a página mostra o aviso "em breve".

export type Listing = {
  id: string;
  mls: "miami" | "stellar";
  price: number;
  beds?: number;
  baths?: number;
  sqft?: number;
  street?: string;
  city?: string;
  photo?: string;
  officeName?: string; // imobiliária responsável (exigência do IDX)
};

// Preço mínimo por MLS (decisão do Ramon, 04/11/2026): Miami US$ 550 mil, Orlando US$ 350 mil.
// Para mudar sem mexer no código: Vercel → MLS_MIN_PRICE_MIAMI / MLS_MIN_PRICE_STELLAR.
const SOURCES = [
  { mls: "miami" as const, token: process.env.BRIDGE_TOKEN_MIAMI, dataset: process.env.BRIDGE_DATASET_MIAMI, min: Number(process.env.MLS_MIN_PRICE_MIAMI || 550000) },
  { mls: "stellar" as const, token: process.env.BRIDGE_TOKEN_STELLAR, dataset: process.env.BRIDGE_DATASET_STELLAR, min: Number(process.env.MLS_MIN_PRICE_STELLAR || 350000) },
];

export const MLS_READY = SOURCES.some((s) => s.token && s.dataset);
// MLS de Orlando (Stellar) ligado? Enquanto não, a busca de Orlando mostra o convite para receber a seleção pelo WhatsApp.
export const STELLAR_READY = SOURCES.some((s) => s.mls === "stellar" && s.token && s.dataset);

export type Search = { mls?: Listing["mls"]; minPrice?: number; maxPrice?: number; beds?: number };

type Raw = Record<string, any>;

function toListing(mls: Listing["mls"], r: Raw): Listing {
  return {
    id: String(r.ListingKey ?? r.ListingId),
    mls,
    price: Number(r.ListPrice) || 0,
    beds: r.BedroomsTotal ?? undefined,
    baths: r.BathroomsTotalInteger ?? undefined,
    sqft: r.LivingArea ?? undefined,
    street: r.UnparsedAddress ?? undefined,
    city: r.City ?? undefined,
    photo: r.Media?.[0]?.MediaURL ?? undefined,
    officeName: r.ListOfficeName ?? undefined,
  };
}

export type ListingDetail = Listing & {
  photos: string[];
  remarks?: string;
  yearBuilt?: number;
  subType?: string;
  postal?: string;
  lotSqft?: number;
  garage?: number;
  hoa?: number;
  hoaFreq?: string;
  pool?: boolean;
  waterfront?: boolean;
  view?: string;
  stories?: number;
  tax?: number;
  taxYear?: number;
  county?: string;
  mlsNumber?: string;
};

// Um imóvel do MLS pelo código (para a página do imóvel).
export async function getListing(mls: Listing["mls"], key: string): Promise<ListingDetail | null> {
  const s = SOURCES.find((x) => x.mls === mls);
  if (!s?.token || !s.dataset || !/^[A-Za-z0-9_-]{1,64}$/.test(key)) return null;
  const q = new URLSearchParams({
    access_token: s.token,
    $top: "1",
    $filter: `ListingKey eq '${key}' and StandardStatus eq 'Active'`,
  });
  try {
    const res = await fetch(`https://api.bridgedataoutput.com/api/v2/OData/${s.dataset}/Property?${q}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const r = (await res.json()).value?.[0];
    if (!r) return null;
    return {
      ...toListing(mls, r),
      photos: (r.Media ?? []).map((m: Raw) => m.MediaURL).filter(Boolean),
      remarks: r.PublicRemarks ?? undefined,
      yearBuilt: r.YearBuilt ?? undefined,
      subType: r.PropertySubType ?? undefined,
      postal: r.PostalCode ?? undefined,
      lotSqft: r.LotSizeSquareFeet ?? (r.LotSizeAcres ? Math.round(r.LotSizeAcres * 43560) : undefined),
      garage: r.GarageSpaces ?? r.ParkingTotal ?? undefined,
      hoa: r.AssociationFee ?? undefined,
      hoaFreq: r.AssociationFeeFrequency ?? undefined,
      pool: r.PoolPrivateYN ?? undefined,
      waterfront: r.WaterfrontYN ?? undefined,
      view: Array.isArray(r.View) ? r.View.join(", ") : r.View ?? undefined,
      stories: r.StoriesTotal ?? r.Stories ?? undefined,
      tax: r.TaxAnnualAmount ?? undefined,
      taxYear: r.TaxYear ?? undefined,
      county: r.CountyOrParish ?? undefined,
      mlsNumber: r.ListingId ?? undefined,
    };
  } catch {
    return null;
  }
}

// Endereço público da página do imóvel: /homes/mls/m-KEY/ (Miami) ou s-KEY (Orlando/Stellar).
export const listingSlug = (l: Pick<Listing, "mls" | "id">) => `${l.mls === "miami" ? "m" : "s"}-${l.id}`;

export async function getListings(search: Search = {}, limit = 24): Promise<Listing[]> {
  const out: Listing[] = [];
  for (const s of SOURCES) {
    if (!s.token || !s.dataset) continue;
    if (search.mls && search.mls !== s.mls) continue;
    const f = [
      "StandardStatus eq 'Active'",
      "PropertyType eq 'Residential'",
      // Só imóveis: fora vaga de barco, terreno e similares (não têm quarto).
      "BedroomsTotal ge 1",
      `ListPrice ge ${Math.max(s.min, search.minPrice || 0)}`,
    ];
    if (search.maxPrice) f.push(`ListPrice le ${search.maxPrice}`);
    if (search.beds) f.push(`BedroomsTotal ge ${search.beds}`);
    const q = new URLSearchParams({
      access_token: s.token,
      $top: String(limit),
      $orderby: "ModificationTimestamp desc",
      $filter: f.join(" and "),
    });
    try {
      const res = await fetch(`https://api.bridgedataoutput.com/api/v2/OData/${s.dataset}/Property?${q}`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) continue;
      const json = await res.json();
      for (const r of json.value ?? []) out.push(toListing(s.mls, r));
    } catch {
      // Falha no MLS não derruba a página.
    }
  }
  return out.sort((a, b) => b.price - a.price);
}
