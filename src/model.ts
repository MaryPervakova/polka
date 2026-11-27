export const statuses = [
  "Черновик",
  "Активен",
  "На поддержке",
  "Требует проверки",
  "Архив",
  "Архив в паблике",
] as const;
export const types = ["Проект", "Продукт"] as const;
export interface Variant {
  label: string;
  tilda: string;
  published: string;
}
export interface LibraryLink {
  label: string;
  url: string;
}
export interface Card {
  id: string;
  version: number;
  title: string;
  type: string;
  status: string;
  topic: string;
  customer: string;
  responsible: string;
  executors: string[];
  started: string;
  startedRaw: string;
  taskLog: string;
  changed: string;
  changedRaw: string;
  changeDescription: string;
  repository: string;
  metrikaUrl: string;
  libraryLinks: LibraryLink[];
  variants: Variant[];
  tz: string[];
  figma: string[];
  tags: string[];
  preview: string;
  createdAt: string;
  editedAt: string;
  deletedAt: string;
  order: number;
}
export interface Topic {
  id: string;
  name: string;
}
export interface Tag extends Topic {
  selectable: boolean;
}
export interface Person extends Topic {
  responsible: boolean;
  executor: boolean;
}
export interface Catalogue {
  cards: Card[];
  topics: Topic[];
  tags: Tag[];
  people: Person[];
  revision: number;
}
export function emptyCard(): Card {
  return {
    id: "",
    version: 0,
    title: "",
    type: "",
    status: "",
    topic: "",
    customer: "",
    responsible: "",
    executors: [],
    started: "",
    startedRaw: "",
    taskLog: "",
    changed: "",
    changedRaw: "",
    changeDescription: "",
    repository: "",
    metrikaUrl: "",
    libraryLinks: [],
    variants: [{ label: "", tilda: "", published: "" }],
    tz: [],
    figma: [],
    tags: [],
    preview: "",
    createdAt: "",
    editedAt: "",
    deletedAt: "",
    order: 0,
  };
}
