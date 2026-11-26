export const STATUSES = [
  "Черновик",
  "Активен",
  "На поддержке",
  "Требует проверки",
  "Архив",
  "Архив в паблике",
];
export const TAGS = [
  "Tilda zeroblock",
  "Vibe-coding",
  "Стандартный блоки",
  "HTML",
  "CSS",
  "JavaScript",
  "2ГИС",
  "Three.js",
  "<model-viewer>",
  "lidrekon",
  "GoogleSheet",
];
export const TOPICS = [
  "Архивные в паблике",
  "Аудиоэкскурсии",
  "Библиотека анимаций",
  "БКЛ",
  "Визитки",
  "Главная МТ",
  "Каток СРВ",
  "Ленинградский вокзал",
  "Метро",
  "Москва-сити",
  "Московский паркинг",
  "Мотофестиваль",
  "МТД",
  "МТ Детям",
  "Опросы",
  "Организатор перевозок",
  "Перекрытия + кампании",
  "Помощник Москвы + МТ",
  "По пути",
  "Развязка",
  "Река",
  "Спецпроекты",
  "Стратегия МТ v3.0",
  "ЦОДД",
  "Шаттлы",
  "Электрофест",
  "Feedbacker",
  "Не на Tilda",
];
export function pageId(value) {
  if (!value) return "";
  try {
    const u = new URL(value);
    return /(^|\.)tilda\.(cc|ru)$/.test(u.hostname)
      ? u.searchParams.get("pageid")?.match(/^\d+$/)?.[0] || ""
      : "";
  } catch {
    return "";
  }
}
export function problem(message, status = 400, extra = {}) {
  return Object.assign(new Error(message), { status, ...extra });
}
