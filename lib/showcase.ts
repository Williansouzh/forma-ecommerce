/*
 * As peças que têm recorte sem fundo (`public/images/cutouts/`), com a palavra
 * gigante e o fundo de cada uma. Peça nova entra aqui quando ganhar recorte;
 * sem entrada, ela só não aparece na vitrine animada.
 */
export const SHOWCASE: Record<string, { word: string; background: string }> = {
  "cactos-mesa": { word: "Cactos", background: "#1F4D33" },
  "dragao-articulado": { word: "Dragão", background: "#3D2A6B" },
  "vaso-canelado": { word: "Vaso", background: "#8F3A17" },
  "gato-contorno": { word: "Gato", background: "#A9700A" },
  "tag-pet": { word: "Pet", background: "#0F5570" },
  "dinos-mesa": { word: "Dinos", background: "#7A1F3D" },
  "vaso-nervura": { word: "Nervura", background: "#3F4A5C" },
};
