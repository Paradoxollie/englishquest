export const catalogueSkills = {
  vocabulaire: { label: "Vocabulaire", short: "Vocabulaire" },
  grammaire: { label: "Grammaire et conjugaison", short: "Grammaire" },
  "comprehension-orale": { label: "Compréhension orale", short: "Compréhension orale" },
  "comprehension-ecrite": { label: "Compréhension écrite", short: "Compréhension écrite" },
  orthographe: { label: "Orthographe et jeux de lettres", short: "Orthographe" },
} as const;

export type CatalogueSkill = keyof typeof catalogueSkills;
export type CatalogueFilter = "tous" | CatalogueSkill;

export function readCatalogueFilter(value: string | null): CatalogueFilter {
  return value && Object.hasOwn(catalogueSkills, value) ? value as CatalogueSkill : "tous";
}

export function catalogueQuery(filter: CatalogueFilter): string {
  return filter === "tous" ? "" : `?competence=${filter}`;
}
