import { emptyCard } from "./model";

export const demoPath = "/demo/tram-excursions";
export const demoCard = {
  ...emptyCard(),
  title: "Экскурсии на трамваях",
  type: "Проект",
  status: "Активен",
  preview: "/project-detail/imgCover.png",
  started: "2026-04-14",
  changed: "2026-04-14",
  taskLog: "ТЗ в виде готовых макетов заказчик выкладывает по ссылке в Фигма",
  figma: [
    "https://www.figma.com/design/cgMluY8YzDt8YUhXtrckFS/Visual-Taste-Model?node-id=71-13809",
  ],
  libraryLinks: [
    {
      label: "Блоки при скроле",
      url: "https://i.transport.mos.ru/components/transition#round",
    },
  ],
};
