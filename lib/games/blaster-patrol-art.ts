export const patrolArt = {
  sky: "/art/blaster/orbite.webp",
  ship: "/art/blaster/patrouilleur.webp",
  courier: "/art/blaster/courrier.webp",
  rocks: ["/art/blaster/meteore-rouge.webp", "/art/blaster/meteore-ocre.webp"],
  cover: "/art/bd/heros-jeu-space-lex.jpg",
  pilot: "/art/personnages/maya-visage.webp",
};

export type BlasterShip = { id: string; name: string; image: string };
export const patrolShip: BlasterShip = { id: "patrol", name: "Patrouilleur", image: patrolArt.ship };
export const starterShip: BlasterShip = { id: "eq_depart_comete", name: "Comète", image: "/art/collection/vaisseau-comete.webp" };
