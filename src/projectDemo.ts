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
  variants: [{ label: "", tilda: "https://tilda.ru/page/?pageid=143456516&projectid=625140", published: "https://i.transport.mos.ru/tram" }],
  figma: ["https://www.figma.com/design/tPED91BA0AsfGA3EjWgzBG/%D0%A2%D1%80%D0%B0%D0%BC%D0%B2%D0%B0%D0%B8--%D0%B8%D1%81%D1%85%D0%BE%D0%B4%D0%BD%D0%B8%D0%BA-%D0%BD%D0%B5-%D0%BD%D0%B0%D1%88-?m=auto&t=IYGqusBJs9NCBPd7-6"],
  tz: ["https://www.figma.com/design/I8h64bPzV3CE5AM9SwzLiT/Audio-tram-landing-page?node-id=58-189&p=f&t=iWyecsmCw4Sf6eQw-11"],
  libraryLinks: [
    { label: "Поп-ап", url: "https://i.transport.mos.ru/components/popup#popup1" },
    { label: "Слайдер с карточками", url: "https://i.transport.mos.ru/components/cards#card_loop" },
    {
      label: "Блоки при скроле",
      url: "https://i.transport.mos.ru/components/transition#round",
    },
  ],
};
