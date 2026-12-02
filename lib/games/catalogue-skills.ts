export const catalogueSkills = {
  vocabulaire: { label: "Vocabulaire", short: "Vocabulaire", card: "Vocabulaire" },
  grammaire: { label: "Grammaire et conjugaison", short: "Grammaire", card: "Grammaire" },
  "comprehension-orale": { label: "Compréhension orale", short: "Compréhension orale", card: "Écoute" },
  "comprehension-ecrite": { label: "Compréhension écrite", short: "Compréhension écrite", card: "Lecture" },
  orthographe: { label: "Orthographe et jeux de lettres", short: "Orthographe", card: "Orthographe" },
} as const;

export type CatalogueSkill = keyof typeof catalogueSkills;
export type CatalogueFilter = "tous" | CatalogueSkill;

export type CatalogueActivity = {
  skill: CatalogueSkill;
  /** Tâche demandée pour réussir une partie ou un mode proposé dès l’accueil. */
  focus: string;
  instruction: string;
};

export function readCatalogueFilter(value: string | string[] | null | undefined): CatalogueFilter {
  const first = Array.isArray(value) ? value[0] : value;
  return first && Object.hasOwn(catalogueSkills, first) ? first as CatalogueSkill : "tous";
}

export function catalogueQuery(filter: CatalogueFilter): string {
  return filter === "tous" ? "" : `?competence=${filter}`;
}
