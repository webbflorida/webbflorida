// Fotos do site. Enquanto `src` estiver vazio, aparece um espaço reservado com a dica de qual foto vai ali.
// Para trocar: salve a imagem em public/photos/ e preencha o src (ex.: "/photos/hero.jpg").
// false = espaço sem foto aparece só como fundo elegante, sem texto de instrução (site no ar).
export const SHOW_PHOTO_HINTS = false;

export type Slot = { src: string; hint: string; alt: string };

export const MEDIA: Record<string, Slot> = {
  hero: { src: "/homes/windermere-4-quartos-piscina/fundos-entardecer.jpg", hint: "Foto ou vídeo em tela cheia: casa de alto padrão ao entardecer, lago em Windermere", alt: "Casa com piscina ao entardecer em Windermere, Orlando" },
  orlando: { src: "/homes/horizon-west-3-quartos/comunidade.jpg", hint: "Orlando: vista aérea de lago e casas em Windermere ou Dr. Phillips", alt: "Vista aérea de comunidade com lago e piscina em Orlando" },
  miami: { src: "/developments/st-regis-brickell/torre.jpg", hint: "Miami: skyline e baía ao entardecer", alt: "Skyline de Brickell e a baía de Miami ao entardecer" },
  ramon: { src: "/team/ramon-brandao.jpg", hint: "Retrato profissional do Ramon (vertical)", alt: "Ramon Brandão" },
  webb2008: { src: "/photos/webb-imoveis-brasil.jpg", hint: "Fachada da Webb Imóveis no Brasil", alt: "Fachada da Webb Imóveis no Brasil" },
  story: { src: "/homes/windermere-4-quartos-piscina/sala.jpg", hint: "Foto ampla: interior de alto padrão ou detalhe de arquitetura", alt: "Sala de casa de alto padrão em Windermere" },
  // Bairros de Orlando com foto de imóvel nosso na região (os outros ficam com fundo neutro).
  "area-windermere": { src: "/homes/windermere-4-quartos-piscina/piscina-jardim.jpg", hint: "Windermere", alt: "Casa com piscina em Windermere" },
  "area-winter-garden": { src: "/homes/horizon-west-3-quartos/exterior.jpg", hint: "Winter Garden", alt: "Casa em Horizon West, Winter Garden" },
  "area-clermont": { src: "/homes/clermont-townhome-3-quartos/exterior.jpg", hint: "Clermont", alt: "Townhome em Clermont" },
};
