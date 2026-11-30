import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import type { Card, Catalogue } from "./model";
import { Button, Icon } from "./ui";
import "./ProjectDetail.css";

const assets = {
  back: "imgIconArrowsDirectionsArrowLeft",
  pencil: "imgIconDesignPencilSimpleLine",
  more: "imgIconSystemDevicesDotsThreeOutline",
  start: "imgIconTimeCalendarBlank",
  change: "imgIconArrowsDirectionsArrowsCounterClockwise",
  copy: "imgIconOfficeEditingCopySimple",
  tilda: "imgTilda1",
  figma: "imgFigmaLogo",
  site: "imgIconCommunicationGlobe",
  link: "imgIconSystemDevicesLinkSimple",
  metric: "imgYandexMetrika1",
  external: "imgIconArrowsDirectionsArrowUpRight",
  avatarBacking: "imgVector",
} as const;
type AssetName = keyof typeof assets;
const tabs = [
  "Техническое задание",
  "ОС заказчика",
  "Бэклог",
  "Комментарии",
  "Лог проекта",
];
const demoTags = [
  "Tilda Zeroblock",
  "HTML",
  "CSS",
  "JavaScript",
  "Стандартный блок",
  "Vibe-coding",
  "2ГИС",
];
const statusTones: Record<string, string> = {
  Активен: "active",
  "На поддержке": "support",
  "Требует проверки": "review",
};

function Art({ name }: { name: AssetName }) {
  return <img alt="" src={`/project-detail/${assets[name]}.svg`} />;
}
function DateTile({
  label,
  value,
  raw,
  icon,
}: {
  label: string;
  value: string;
  raw: string;
  icon: "start" | "change";
}) {
  return (
    <div className="project-date">
      <Art name={icon} />
      <div>
        <span>{label}</span>
        <strong>
          {value ? value.split("-").reverse().join(".") : raw || "—"}
        </strong>
      </div>
    </div>
  );
}
function LinkTile({
  label,
  accessibleLabel = label,
  url,
  icon,
  onCopy,
}: {
  label: string;
  accessibleLabel?: string;
  url: string;
  icon: AssetName;
  onCopy: (url: string) => void;
}) {
  const unavailable = `${accessibleLabel} · ссылка не указана`;
  const body = (
    <>
      <span className={`project-link-art ${icon}`}>
        <Art name={icon} />
      </span>
      <span>{label}</span>
    </>
  );
  return (
    <div className="project-link-tile">
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={accessibleLabel}
          title={accessibleLabel === label ? url : accessibleLabel}
        >
          {body}
        </a>
      ) : (
        <span
          className="project-link-missing"
          title={unavailable}
          aria-label={unavailable}
        >
          {body}
        </span>
      )}
      <button
        type="button"
        className="project-copy"
        aria-label={`Скопировать ссылку: ${accessibleLabel}`}
        title={url ? `Скопировать ссылку: ${accessibleLabel}` : unavailable}
        disabled={!url}
        onClick={() => onCopy(url)}
      >
        <Art name="copy" />
      </button>
    </div>
  );
}
function SidePanel({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`project-panel project-side-panel ${className}`}>
      <h2>{label}</h2>
      <div className="project-side-body project-scroll">{children}</div>
    </section>
  );
}
function Avatars({
  names,
  demo,
  owner = false,
}: {
  names: string[];
  demo: boolean;
  owner?: boolean;
}) {
  if (!demo)
    return names.length ? (
      <ul>
        {names.map((name, index) => (
          <li key={index}>{name}</li>
        ))}
      </ul>
    ) : (
      <span>—</span>
    );
  return (
    <div
      className="project-avatars"
      aria-label={owner ? "Аватар ответственного" : "Аватары исполнителей"}
    >
      {(owner ? ["3"] : ["", "1", "2"]).map((suffix) => (
        <div className="project-avatar" key={suffix}>
          {suffix === "1" && (
            <span>
              <Art name="avatarBacking" />
            </span>
          )}
          <img
            src={`/project-detail/imgAvatar${suffix}.png`}
            width="40"
            height="40"
            alt=""
          />
        </div>
      ))}
    </div>
  );
}

export function ProjectDetail({
  card,
  data,
  go,
  action,
  demo = false,
}: {
  card: Card;
  data?: Catalogue;
  go: (path: string) => void;
  action?: (action: string, card: Card) => void;
  demo?: boolean;
}) {
  const [tab, setTab] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const tabId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const title = card.title || "Без названия";
  const owners = data?.people.find((person) => person.id === card.responsible);
  const executors = card.executors.flatMap(
    (id) => data?.people.find((person) => person.id === id)?.name || [],
  );
  const tags = demo
    ? demoTags
    : card.tags.flatMap(
        (id) => data?.tags.find((tag) => tag.id === id)?.name || [],
      );
  const multiple = card.variants.length > 1;
  const topic = data?.topics.find((entry) => entry.id === card.topic)?.name;
  const library = card.libraryLinks ?? [];
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setAnnouncement("Ссылка скопирована");
    } catch {
      setAnnouncement("Не удалось скопировать ссылку");
    }
  }
  function activate(index: number) {
    setTab(index);
    panelRef.current?.scrollTo(0, 0);
  }
  function tabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const next = {
      ArrowRight: (tab + 1) % tabs.length,
      ArrowLeft: (tab + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activate(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  }
  function link(
    label: string,
    url: string,
    icon: AssetName,
    accessibleLabel?: string,
  ) {
    return (
      <LinkTile
        label={label}
        accessibleLabel={accessibleLabel}
        url={url}
        icon={icon}
        onCopy={(value) => void copy(value)}
      />
    );
  }
  const figmaLinks = (showMissing: boolean, urls = card.figma) =>
    urls.length
      ? urls.map((url, index) => (
          <LinkTile
            key={index}
            label={card.figma.length > 1 ? `Figma ${index + 1}` : "Figma"}
            accessibleLabel={undefined}
            url={url}
            icon="figma"
            onCopy={(value) => void copy(value)}
          />
        ))
      : showMissing && link("Figma", "", "figma");
  return (
    <div className="project-detail">
      <Button
        className="project-back"
        variant="text"
        color="neutral"
        size="sm"
        startIcon={<Art name="back" />}
        onClick={() => go(card.deletedAt ? "/trash" : "/")}
      >
        Назад
      </Button>
      <header className="project-heading">
        <div className="project-heading-copy">
          <div className="project-badges">
            <span className={`project-badge ${statusTones[card.status] || ""}`}>
              {demo ? "Активна" : card.status || "Статус не выбран"}
            </span>
            {card.type && <span className="project-badge">{card.type}</span>}
            {demo && <span className="project-badge">Пример</span>}
            {card.deletedAt && (
              <span className="project-badge">Карточка в корзине</span>
            )}
          </div>
          <h1 tabIndex={0}>{title}</h1>
          <p tabIndex={0}>
            {demo
              ? "Познавательные экскурсии для пассажиров транспорта"
              : topic || "Без темы"}
          </p>
        </div>
        {action && (
          <div className="project-actions">
            {card.deletedAt ? (
              <>
                <Button color="neutral" onClick={() => action("restore", card)}>
                  Восстановить
                </Button>
                <Button
                  color="error"
                  variant="text"
                  onClick={() => action("purge", card)}
                >
                  Удалить безвозвратно
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="project-edit"
                  startIcon={<Art name="pencil" />}
                  onClick={() => go(`/cards/${card.id}/edit`)}
                >
                  Редактировать
                </Button>
                <details
                  className="project-more"
                  ref={menuRef}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.currentTarget.open = false;
                      event.currentTarget.querySelector("summary")?.focus();
                    }
                  }}
                >
                  <summary aria-label="Действия с карточкой">
                    <Art name="more" />
                  </summary>
                  <button
                    type="button"
                    onClick={() => {
                      if (menuRef.current) menuRef.current.open = false;
                      action("trash", card);
                    }}
                  >
                    Переместить в корзину
                  </button>
                </details>
              </>
            )}
          </div>
        )}
      </header>
      <div className="project-grid">
        <section
          className="project-panel project-overview"
          aria-label="О проекте"
        >
          <div className="project-cover">
            {card.preview ? (
              <img src={card.preview} alt={`Превью: ${title}`} />
            ) : (
              <div>
                <Icon name="image" size={36} />
                Без превью
              </div>
            )}
          </div>
          <div className="project-overview-body project-scroll">
            <div className="project-overview-top">
              <div className="project-dates">
                <DateTile
                  label="Начало работ:"
                  value={card.started}
                  raw={card.startedRaw}
                  icon="start"
                />
                <DateTile
                  label="Последние изменения:"
                  value={card.changed}
                  raw={card.changedRaw}
                  icon="change"
                />
              </div>
              {multiple ? (
                <>
                  {card.variants.map((variant, index) => {
                    const variantLabel =
                      variant.label || `Страница ${index + 1}`;
                    return (
                      <div key={index}>
                        <h3>{variantLabel}</h3>
                        <div className="project-links">
                          {link(
                            "Tilda",
                            variant.tilda,
                            "tilda",
                            `Tilda (${variantLabel})`,
                          )}
                          {link(
                            "Site",
                            variant.published,
                            "site",
                            `Site (${variantLabel})`,
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div className="project-links">{figmaLinks(true)}</div>
                </>
              ) : (
                <>
                  {card.variants[0]?.label && <h3>{card.variants[0].label}</h3>}
                  <div className="project-links project-primary-links">
                    {link("Tilda", card.variants[0]?.tilda || "", "tilda")}
                    {figmaLinks(true)}
                    {link("Site", card.variants[0]?.published || "", "site")}
                  </div>
                </>
              )}
              {card.repository && (
                <div className="project-links">
                  {link("Репозиторий", card.repository, "link")}
                </div>
              )}
            </div>
            <div className="project-customers">
              <h2>{demo ? "Заказчики:" : "Заказчик:"}</h2>
              <div className="project-customer-list">
                {demo ? (
                  [0, 1].map((index) => (
                    <div className="project-customer" key={index}>
                      <span>Анна Демчикова</span>
                      <div>
                        <span>@anchen11</span>
                        <button
                          type="button"
                          className="project-copy"
                          aria-label="Скопировать контакт: @anchen11"
                          onClick={() => void copy("@anchen11")}
                        >
                          <Art name="copy" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="project-customer">{card.customer || "—"}</div>
                )}
              </div>
            </div>
          </div>
        </section>
        <div className="project-sidebar">
          <div className="project-people">
            <SidePanel label="Исполнители:" className="project-person">
              <Avatars names={executors} demo={demo} />
            </SidePanel>
            <SidePanel label="Ответственный:" className="project-person">
              <Avatars names={owners ? [owners.name] : []} demo={demo} owner />
            </SidePanel>
          </div>
          <SidePanel label="Технологии и интеграции" className="project-tech">
            {tags.length ? (
              <div className="project-chips">
                {tags.map((tag, index) => (
                  <span
                    className={`project-chip tech-${demoTags.indexOf(tag)}`}
                    key={index}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              <span className="project-muted">Не указаны</span>
            )}
          </SidePanel>
          <SidePanel
            label="Механики из библиотеки анимаций"
            className="project-library"
          >
            {library.length ? (
              <div className="project-chips">
                {library.map(({ label, url }, index) =>
                  url ? (
                    <a
                      className="project-chip project-library-link"
                      key={index}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {label}
                      <Art name="external" />
                    </a>
                  ) : (
                    <span
                      className="project-chip project-library-link"
                      key={index}
                      title="Ссылка не указана"
                      aria-disabled="true"
                    >
                      {label}
                      <Art name="external" />
                    </span>
                  ),
                )}
              </div>
            ) : (
              <span className="project-muted">Не указаны</span>
            )}
          </SidePanel>
        </div>
        <section className="project-panel project-notes">
          <div
            className="project-tabs project-scroll"
            role="tablist"
            aria-label="Материалы проекта"
            onKeyDown={tabKeys}
          >
            {tabs.map((label, index) => (
              <button
                key={label}
                type="button"
                role="tab"
                id={`${tabId}-tab-${index}`}
                aria-selected={tab === index}
                aria-controls={`${tabId}-panel`}
                tabIndex={tab === index ? 0 : -1}
                onClick={() => activate(index)}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className="project-tab-body project-scroll"
            id={`${tabId}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabId}-tab-${tab}`}
            tabIndex={0}
            ref={panelRef}
          >
            {tab === 0 && (
              <>
                <p>
                  {card.taskLog ||
                    (!card.tz.length && !card.figma.length
                      ? "Техническое задание не указано."
                      : "")}
                </p>
                <div className="project-links">
                  {card.tz.map((url, index) => (
                    <LinkTile
                      key={index}
                      label={
                        card.tz.length > 1
                          ? `Техническое задание ${index + 1}`
                          : "Техническое задание"
                      }
                      url={url}
                      icon="link"
                      onCopy={(value) => void copy(value)}
                    />
                  ))}
                  {demo && !card.tz.length && link("Техническое задание", "", "link")}
                  {figmaLinks(demo, demo ? card.tz : card.figma)}
                </div>
              </>
            )}
            {tab > 0 && tab < 4 && (
              <p className="project-muted">
                {
                  [
                    "",
                    "Обратной связи пока нет.",
                    "В бэклоге пока нет задач.",
                    "Комментариев пока нет.",
                  ][tab]
                }
              </p>
            )}
            {tab === 4 && (
              <>
                <p>
                  {card.changeDescription || "Описание изменений не указано."}
                </p>
                {card.editedAt && (
                  <p className="project-muted">
                    Карточка изменена{" "}
                    {new Intl.DateTimeFormat("ru-RU", {
                      dateStyle: "long",
                      timeZone: "Europe/Moscow",
                    }).format(new Date(card.editedAt))}
                  </p>
                )}
              </>
            )}
          </div>
        </section>
        <SidePanel label="Метрика" className="project-metric">
          {link("Яндекс Метрика", card.metrikaUrl ?? "", "metric")}
        </SidePanel>
      </div>
      {announcement && (
        <div className="toast" role="status">
          {announcement}
          <button
            type="button"
            aria-label="Закрыть уведомление"
            onClick={() => setAnnouncement("")}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
