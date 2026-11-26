import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode, MutableRefObject } from "react";
import { Box, Button, CatalogIcon, Icon, Status } from "./ui";
import { emptyCard, statuses, types } from "./model";
import type { Card, Catalogue } from "./model";
import "./App.css";

interface Failure {
  message: string;
  code?: string;
  cardId?: string;
}
async function command(
  data: object,
): Promise<{ state: Catalogue; value: string }> {
  const response = await fetch("/api/command", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).catch(() => {
    throw {
      message:
        "Не удалось связаться с локальным сервером. Введённое осталось в форме. Попробуйте ещё раз.",
    };
  });
  const result = await response.json().catch(() => {
    throw {
      message: "Сервер вернул непонятный ответ. Введённое осталось в форме.",
    };
  });
  if (!response.ok) throw result;
  return result;
}
function countLabel(n: number) {
  return `${n} ${n % 10 === 1 && n % 100 !== 11 ? "страница" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "страницы" : "страниц"}`;
}
function date(value: string, raw = "") {
  return value ? value.split("-").reverse().join(".") : raw || "—";
}
const title = (card: Card) => card.title || "Без названия";

function Dialog({
  title: heading,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-heading">
        <h2 id={headingId}>{heading}</h2>
        <button className="icon-button" onClick={onClose} aria-label="Закрыть">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Preview({
  card,
  large = false,
}: {
  card: Pick<Card, "preview" | "title">;
  large?: boolean;
}) {
  return (
    <div className={`preview ${large ? "preview-large" : ""}`}>
      {card.preview ? (
        <img
          src={card.preview}
          alt={`Превью: ${card.title || "без названия"}`}
        />
      ) : (
        <div className="preview-placeholder">
          <Icon name="image" size={large ? 36 : 28} />
          <span>Без превью</span>
        </div>
      )}
    </div>
  );
}
function FailureMessage({ error }: { error: Failure }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest" });
    ref.current?.focus({ preventScroll: true });
  }, [error]);
  return (
    <div ref={ref} tabIndex={-1} className="error-message" role="alert">
      <strong>{error.message}</strong>
      {error.cardId && (
        <a href={`/cards/${error.cardId}`} target="_blank" rel="noreferrer">
          {error.code === "conflict"
            ? "Открыть актуальную версию"
            : "Открыть существующую карточку"}{" "}
          <Icon name="external" size={14} />
        </a>
      )}
    </div>
  );
}
function Filter({
  label,
  options,
  values,
  onChange,
}: {
  label: string;
  options: string[];
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  return (
    <div
      className="filter"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          root.current?.querySelector("button")?.focus();
        }
      }}
    >
      <button
        className={`filter-trigger ${values.length ? "selected" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label}
        {values.length > 0 && (
          <span className="filter-count">{values.length}</span>
        )}
        <CatalogIcon name="caret" />
      </button>
      {open && (
        <div className="filter-menu" aria-label={label}>
          {options.length === 0 ? (
            <p className="muted">Нет доступных значений</p>
          ) : (
            options.map((option) => (
              <label key={option} className="check-row">
                <input
                  type="checkbox"
                  checked={values.includes(option)}
                  onChange={() =>
                    onChange(
                      values.includes(option)
                        ? values.filter((v) => v !== option)
                        : [...values, option],
                    )
                  }
                />
                {option}
              </label>
            ))
          )}
          {values.length > 0 && (
            <button className="text-button" onClick={() => onChange([])}>
              Сбросить выбор
            </button>
          )}
        </div>
      )}
    </div>
  );
}
interface Query {
  query: string;
  topic: string;
  statuses: string[];
  types: string[];
  people: string[];
}
function Catalog({
  data,
  go,
  filters,
  setFilters,
}: {
  data: Catalogue;
  go: (p: string) => void;
  filters: Query;
  setFilters: (q: Query) => void;
}) {
  const [search, setSearch] = useState(filters.query);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (filters.query !== search) setFilters({ ...filters, query: search });
    }, 250);
    return () => clearTimeout(timer);
  }, [search, filters, setFilters]);
  const active = data.cards.filter((c) => !c.deletedAt);
  const topicCounts = new Map<string, number>();
  for (const { topic } of active) {
    topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
  }
  const topics = [
    { id: "all", name: "Все", count: active.length },
    ...data.topics.map((topic) => ({
      ...topic,
      count: topicCounts.get(topic.id) ?? 0,
    })),
    { id: "none", name: "Без темы", count: topicCounts.get("") ?? 0 },
  ];
  const query = filters.query
    .trim()
    .toLocaleLowerCase()
    .replace(/^https?:\/\//, "");
  const filtered = active
    .filter(
      (c) =>
        (!query ||
          c.title.toLocaleLowerCase().includes(query) ||
          c.variants.some((v) =>
            v.published
              .toLocaleLowerCase()
              .replace(/^https?:\/\//, "")
              .includes(query),
          )) &&
        (query ||
          filters.topic === "all" ||
          (filters.topic === "none" ? !c.topic : c.topic === filters.topic)) &&
        (!filters.statuses.length || filters.statuses.includes(c.status)) &&
        (!filters.types.length || filters.types.includes(c.type)) &&
        (!filters.people.length ||
          c.executors.some((id) => filters.people.includes(id))),
    )
    .sort((a, b) => b.order - a.order);
  const hasFilters = Boolean(
    query ||
    filters.statuses.length ||
    filters.types.length ||
    filters.people.length ||
    filters.topic !== "all",
  );
  function clear() {
    setSearch("");
    setFilters({
      query: "",
      topic: "all",
      statuses: [],
      types: [],
      people: [],
    });
  }
  return (
    <div className="catalog">
      <header className="page-heading catalog-heading">
        <h1>Каталог страниц</h1>
        <Button
          color="neutral"
          className="catalog-add"
          startIcon={<CatalogIcon name="plus" />}
          onClick={() => go("/cards/new")}
        >
          Добавить страницу
        </Button>
      </header>
      <div className="catalog-tools">
        <div className="search-field">
          <CatalogIcon name="search" />
          <input
            aria-label="Поиск по названию или адресу"
            placeholder="Что найти?"
            aria-keyshortcuts="/"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="icon-button"
              aria-label="Очистить поиск"
              onClick={() => setSearch("")}
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
        <div className="filters">
          <Filter
            label="Статус"
            options={[...statuses]}
            values={filters.statuses}
            onChange={(v) => setFilters({ ...filters, statuses: v })}
          />
          <Filter
            label="Тип"
            options={[...types]}
            values={filters.types}
            onChange={(v) => setFilters({ ...filters, types: v })}
          />
          <Filter
            label="Исполнитель"
            options={data.people.map((p) => p.name)}
            values={filters.people.map(
              (id) => data.people.find((p) => p.id === id)?.name || "",
            )}
            onChange={(v) =>
              setFilters({
                ...filters,
                people: data.people
                  .filter((p) => v.includes(p.name))
                  .map((p) => p.id),
              })
            }
          />
        </div>
      </div>
      <div className="catalog-topics" role="group" aria-label="Тематики">
        {topics.map(({ id, name, count }) => (
          <button
            key={id}
            aria-pressed={filters.topic === id}
            onClick={() => setFilters({ ...filters, topic: id })}
          >
            {name}
            <span className="topic-count">{count}</span>
          </button>
        ))}
      </div>
      {(hasFilters || search) && (
        <div className="catalog-feedback">
          <p aria-live="polite">
            {query && "Поиск по всем тематикам · "}
            {countLabel(filtered.length)}
          </p>
          <button className="text-button" onClick={clear}>
            Сбросить всё
          </button>
        </div>
      )}
      {filtered.length ? (
        <div className="card-grid">
          {filtered.map((c) => (
            <a
              className="catalog-card"
              key={c.id}
              href={`/cards/${c.id}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  go(`/cards/${c.id}`);
                }
              }}
            >
              <Status value={c.status} />
              <Preview card={c} />
              <h2 className="card-title">{title(c)}</h2>
            </a>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-symbol">
            <Icon name={hasFilters ? "search" : "book"} size={34} />
          </div>
          <h2>
            {hasFilters ? "Ничего не найдено" : "В каталоге пока нет страниц"}
          </h2>
          <p>
            {hasFilters
              ? "Попробуйте изменить запрос или фильтры."
              : "Соберите страницы и материалы в одном месте.\nНачните с того, что есть, и дополните карточку позже."}
          </p>
          <Button
            color="neutral"
            variant={hasFilters ? "outlined" : "contained"}
            onClick={hasFilters ? clear : () => go("/cards/new")}
          >
            {hasFilters ? "Сбросить фильтры" : "Добавить первую страницу"}
          </Button>
          {!hasFilters && <small>Все поля необязательны</small>}
        </div>
      )}
    </div>
  );
}
function LinkList({
  values,
  empty = "Ссылок пока нет",
}: {
  values: string[];
  empty?: string;
}) {
  return values.length ? (
    <div className="link-list">
      {values.map((url, i) => (
        <a key={`${i}-${url}`} href={url} target="_blank" rel="noreferrer">
          {url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          <Icon name="external" size={15} />
        </a>
      ))}
    </div>
  ) : (
    <span className="muted">{empty}</span>
  );
}
function Detail({
  card,
  data,
  go,
  action,
}: {
  card: Card;
  data: Catalogue;
  go: (p: string) => void;
  action: (a: string, c: Card) => void;
}) {
  return (
    <>
      <button
        className="back-link"
        onClick={() => go(card.deletedAt ? "/trash" : "/")}
      >
        <Icon name="arrow" size={17} />
        {card.deletedAt ? "Корзина" : "Каталог страниц"}
      </button>
      <header className="page-heading detail-heading">
        <div>
          <h1>{title(card)}</h1>
          <div className="detail-meta">
            <Status value={card.status} />
            {card.type && <span>{card.type}</span>}
            <span>
              {data.topics.find((t) => t.id === card.topic)?.name || "Без темы"}
            </span>
          </div>
        </div>
        <div className="actions">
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
                variant="outlined"
                color="neutral"
                startIcon={<Icon name="edit" size={17} />}
                onClick={() => go(`/cards/${card.id}/edit`)}
              >
                Редактировать
              </Button>
              <button
                className="icon-button danger"
                aria-label="Удалить карточку"
                onClick={() => action("trash", card)}
              >
                <Icon name="trash" />
              </button>
            </>
          )}
        </div>
      </header>
      {card.deletedAt && (
        <div className="notice">
          Карточка в корзине. Восстановите её, чтобы внести изменения.
        </div>
      )}
      <div className="detail-layout">
        <div className="detail-main">
          <Preview card={card} large />
          <section className="detail-section">
            <h2>
              {card.variants.length === 2 ? "Страницы проекта" : "Страница"}
            </h2>
            {card.variants.map((v, i) => (
              <div key={i} className="variant-detail">
                {card.variants.length === 2 && (
                  <h3>{v.label || `Страница ${i + 1}`}</h3>
                )}
                <dl>
                  <div>
                    <dt>В проде</dt>
                    <dd>
                      <LinkList
                        values={v.published ? [v.published] : []}
                        empty="Адрес не указан"
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>Tilda</dt>
                    <dd>
                      <LinkList
                        values={v.tilda ? [v.tilda] : []}
                        empty="Ссылка не указана"
                      />
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
            <dl>
              <div>
                <dt>Репозиторий</dt>
                <dd>
                  <LinkList
                    values={card.repository ? [card.repository] : []}
                    empty="Не указан"
                  />
                </dd>
              </div>
            </dl>
          </section>
          <section className="detail-section">
            <h2>Материалы</h2>
            <dl>
              <div>
                <dt>Техническое задание</dt>
                <dd>
                  <LinkList values={card.tz} />
                </dd>
              </div>
              <div>
                <dt>Лог ТЗ</dt>
                <dd className="preserve-lines">{card.taskLog || "—"}</dd>
              </div>
              <div>
                <dt>Макеты Figma</dt>
                <dd>
                  <LinkList values={card.figma} />
                </dd>
              </div>
            </dl>
          </section>
          <section className="detail-section">
            <h2>Последние изменения страницы</h2>
            <dl>
              <div>
                <dt>Дата</dt>
                <dd>{date(card.changed, card.changedRaw)}</dd>
              </div>
              <div>
                <dt>Что изменилось</dt>
                <dd className="preserve-lines">
                  {card.changeDescription || "—"}
                </dd>
              </div>
            </dl>
          </section>
        </div>
        <aside className="detail-aside">
          <section>
            <h2>О проекте</h2>
            <dl className="vertical">
              <div>
                <dt>Заказчик</dt>
                <dd>{card.customer || "—"}</dd>
              </div>
              <div>
                <dt>Ответственный</dt>
                <dd>
                  {data.people.find((p) => p.id === card.responsible)?.name ||
                    "—"}
                </dd>
              </div>
              <div>
                <dt>Исполнители</dt>
                <dd>
                  {card.executors
                    .map((id) => data.people.find((p) => p.id === id)?.name)
                    .filter(Boolean)
                    .join(", ") || "—"}
                </dd>
              </div>
              <div>
                <dt>Начало работ</dt>
                <dd>{date(card.started, card.startedRaw)}</dd>
              </div>
            </dl>
          </section>
          <section>
            <h2>Технологии и интеграции</h2>
            <div className="tag-list">
              {card.tags.length ? (
                card.tags.map((id) => {
                  const t = data.tags.find((t) => t.id === id);
                  return (
                    <span className="tag" key={id}>
                      {t?.name}
                      {t && !t.selectable && (
                        <small> · недоступен для выбора</small>
                      )}
                    </span>
                  );
                })
              ) : (
                <span className="muted">Не указаны</span>
              )}
            </div>
          </section>
          <p className="system-date">
            Карточка изменена{" "}
            {new Intl.DateTimeFormat("ru-RU", {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Europe/Moscow",
            }).format(new Date(card.editedAt))}
          </p>
        </aside>
      </div>
    </>
  );
}
function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
function UrlFields({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="field">
      <span>{label}</span>
      {values.map((url, i) => (
        <div className="url-row" key={i}>
          <input
            aria-label={`${label}: ссылка ${i + 1}`}
            placeholder="https://"
            value={url}
            onChange={(e) =>
              onChange(values.map((v, j) => (i === j ? e.target.value : v)))
            }
          />
          <button
            type="button"
            className="icon-button"
            aria-label={`Убрать ссылку ${i + 1}: ${label}`}
            onClick={() => onChange(values.filter((_, j) => i !== j))}
          >
            <Icon name="close" size={17} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-button add-link"
        onClick={() => onChange([...values, ""])}
      >
        <Icon name="plus" size={16} />
        Добавить ссылку
      </button>
    </div>
  );
}
function CardForm({
  initial: initialCard,
  data,
  go,
  onSaved,
  dirtyRef,
}: {
  initial: Card;
  data: Catalogue;
  go: (p: string) => void;
  onSaved: (d: Catalogue, id: string) => void;
  dirtyRef: MutableRefObject<boolean>;
}) {
  const [initial] = useState(initialCard);
  const [draft, setDraft] = useState(initial);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const changed =
    JSON.stringify(draft) !== JSON.stringify(initial) || Boolean(preview);
  useEffect(() => {
    dirtyRef.current = changed;
    return () => {
      dirtyRef.current = false;
    };
  }, [changed, dirtyRef]);
  function update<K extends keyof Card>(field: K, value: Card[K]) {
    setDraft((old) => ({ ...old, [field]: value }));
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await command({
        action: "save",
        card: {
          ...draft,
          tz: draft.tz.filter(Boolean),
          figma: draft.figma.filter(Boolean),
        },
        preview,
      });
      dirtyRef.current = false;
      onSaved(r.state, r.value);
    } catch (err) {
      setError(err as Failure);
    } finally {
      setBusy(false);
    }
  }
  function upload(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 5000000
    ) {
      setError({ message: "Выберите PNG, JPG или WebP размером до 5 МБ." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(String(reader.result));
      setError(null);
    };
    reader.onerror = () =>
      setError({ message: "Не удалось прочитать файл. Выберите его ещё раз." });
    reader.readAsDataURL(file);
  }
  const text = (key: keyof Card, placeholder = "") => (
    <input
      placeholder={placeholder}
      value={String(draft[key])}
      onChange={(e) => update(key, e.target.value as never)}
    />
  );
  const selection = (
    key: "type" | "status" | "topic",
    options: { id: string; name: string }[],
  ) => (
    <select value={draft[key]} onChange={(e) => update(key, e.target.value)}>
      <option value="">{key === "topic" ? "Без темы" : "Не выбран"}</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
  return (
    <form onSubmit={save} noValidate>
      <fieldset disabled={busy} className="form-controls">
        <button
          type="button"
          className="back-link"
          onClick={() => go(initial.id ? `/cards/${initial.id}` : "/")}
        >
          <Icon name="arrow" size={17} />
          {initial.id ? "К карточке" : "Каталог страниц"}
        </button>
        <header className="page-heading">
          <div>
            <h1>{initial.id ? "Редактирование страницы" : "Новая страница"}</h1>
            <p>Заполните то, что уже известно. Все поля необязательны.</p>
          </div>
          <div className="actions">
            <Button
              color="neutral"
              variant="outlined"
              onClick={() => go(initial.id ? `/cards/${initial.id}` : "/")}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              color="neutral"
              disabled={Boolean(initial.id) && !changed}
              loading={busy}
            >
              Сохранить
            </Button>
          </div>
        </header>
        {error && <FailureMessage error={error} />}
        <div className="form-layout">
          <div className="form-main">
            <section className="form-section">
              <div className="section-title">
                <h2>Основное</h2>
                <p>Как найти и узнать эту страницу</p>
              </div>
              <Field label="Название">
                {text("title", "Например, страница нового маршрута")}
              </Field>
              <div className="form-grid">
                <Field label="Тип">
                  {selection(
                    "type",
                    types.map((name) => ({ id: name, name })),
                  )}
                </Field>
                <Field label="Статус">
                  {selection(
                    "status",
                    statuses.map((name) => ({ id: name, name })),
                  )}
                </Field>
              </div>
              <Field label="Тематика">{selection("topic", data.topics)}</Field>
            </section>
            <section className="form-section">
              <div className="section-title">
                <h2>Адреса страниц</h2>
                <p>Сайт и страница в конструкторе</p>
              </div>
              {draft.variants.map((v, i) => (
                <div className="variant-form" key={i}>
                  {draft.variants.length === 2 && (
                    <>
                      <div className="variant-heading">
                        <h3>Страница {i + 1}</h3>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            update(
                              "variants",
                              draft.variants.filter((_, j) => i !== j),
                            )
                          }
                        >
                          Убрать страницу
                        </button>
                      </div>
                      <Field label="Подпись страницы">
                        <input
                          placeholder="Например, RU или EN"
                          value={v.label}
                          onChange={(e) =>
                            update(
                              "variants",
                              draft.variants.map((item, j) =>
                                i === j
                                  ? { ...item, label: e.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </Field>
                    </>
                  )}
                  {(["published", "tilda"] as const).map((field) => (
                    <Field
                      key={field}
                      label={
                        field === "published"
                          ? "Опубликованный сайт"
                          : "Страница в Tilda"
                      }
                      hint={
                        field === "tilda"
                          ? "Ссылка на конкретную страницу с pageid, а не на проект или папку."
                          : undefined
                      }
                    >
                      <input
                        placeholder={
                          field === "published"
                            ? "https://example.ru"
                            : "https://tilda.cc/page/?pageid=…"
                        }
                        value={v[field]}
                        onChange={(e) =>
                          update(
                            "variants",
                            draft.variants.map((item, j) =>
                              i === j
                                ? { ...item, [field]: e.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </Field>
                  ))}
                </div>
              ))}
              {draft.variants.length < 2 && (
                <button
                  type="button"
                  className="text-button add-link"
                  onClick={() =>
                    update("variants", [
                      ...draft.variants,
                      { label: "", tilda: "", published: "" },
                    ])
                  }
                >
                  <Icon name="plus" size={16} />
                  Добавить вторую страницу того же проекта
                </button>
              )}
              <Field label="Репозиторий">
                {text("repository", "https://github.com/…")}
              </Field>
            </section>
            <section className="form-section">
              <div className="section-title">
                <h2>Команда и заказчик</h2>
              </div>
              <Field label="Заказчик">
                {text("customer", "Организация, подразделение или имя")}
              </Field>
              <div className="form-grid">
                <Field label="Ответственный">
                  <select
                    value={draft.responsible}
                    onChange={(e) => update("responsible", e.target.value)}
                  >
                    <option value="">Не выбран</option>
                    {data.people
                      .filter(
                        (p) => p.responsible || draft.responsible === p.id,
                      )
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </Field>
                <Field label="Дата начала работ">
                  <input
                    type="date"
                    value={draft.started}
                    onChange={(e) => {
                      update("started", e.target.value);
                      update("startedRaw", "");
                    }}
                  />
                  {draft.startedRaw && (
                    <small>Исходная дата: {draft.startedRaw}</small>
                  )}
                </Field>
              </div>
              <div className="field">
                <span>Исполнители</span>
                {data.people.filter(
                  (p) => p.executor || draft.executors.includes(p.id),
                ).length ? (
                  data.people
                    .filter((p) => p.executor || draft.executors.includes(p.id))
                    .map((p) => (
                      <label className="check-row" key={p.id}>
                        <input
                          type="checkbox"
                          checked={draft.executors.includes(p.id)}
                          onChange={(e) =>
                            update(
                              "executors",
                              e.target.checked
                                ? [...draft.executors, p.id]
                                : draft.executors.filter((id) => id !== p.id),
                            )
                          }
                        />
                        {p.name}
                      </label>
                    ))
                ) : (
                  <small>
                    Список сотрудников пока не заполнен. Можно вернуться к этому
                    полю позже.
                  </small>
                )}
              </div>
            </section>
            <section className="form-section">
              <div className="section-title">
                <h2>Материалы</h2>
              </div>
              <UrlFields
                label="Технические задания"
                values={draft.tz}
                onChange={(v) => update("tz", v)}
              />
              <Field label="Лог ТЗ">
                <textarea
                  rows={3}
                  placeholder="Коротко о задаче"
                  value={draft.taskLog}
                  onChange={(e) => update("taskLog", e.target.value)}
                />
              </Field>
              <UrlFields
                label="Макеты Figma"
                values={draft.figma}
                onChange={(v) => update("figma", v)}
              />
            </section>
            <section className="form-section">
              <div className="section-title">
                <h2>Последние изменения страницы</h2>
                <p>Что менялось на сайте, а не в этой карточке</p>
              </div>
              <Field label="Дата изменений">
                <input
                  type="date"
                  value={draft.changed}
                  onChange={(e) => {
                    update("changed", e.target.value);
                    update("changedRaw", "");
                  }}
                />
                {draft.changedRaw && (
                  <small>Исходная дата: {draft.changedRaw}</small>
                )}
              </Field>
              <Field label="Что изменилось">
                <textarea
                  rows={4}
                  placeholder="Например, обновили текст и первый экран"
                  value={draft.changeDescription}
                  onChange={(e) => update("changeDescription", e.target.value)}
                />
              </Field>
            </section>
          </div>
          <aside className="form-aside">
            <section>
              <h2>Превью</h2>
              <p>Первый экран страницы</p>
              <Preview
                card={{ title: draft.title, preview: preview || draft.preview }}
              />
              <label className="upload-button">
                <Icon name="upload" size={17} />
                {preview || draft.preview
                  ? "Заменить изображение"
                  : "Загрузить изображение"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    upload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              <small>
                PNG, JPG или WebP · до 5 МБ
                <br />
                Превью применится после сохранения.
              </small>
            </section>
            <section>
              <h2>Технологии и интеграции</h2>
              <div className="tag-options">
                {data.tags
                  .filter((t) => t.selectable || draft.tags.includes(t.id))
                  .map((t) => (
                    <label
                      key={t.id}
                      className={`tag-option ${draft.tags.includes(t.id) ? "checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={draft.tags.includes(t.id)}
                        onChange={(e) =>
                          update(
                            "tags",
                            e.target.checked
                              ? [...draft.tags, t.id]
                              : draft.tags.filter((id) => id !== t.id),
                          )
                        }
                      />
                      <span>
                        {t.name}
                        {!t.selectable && " · недоступен для выбора"}
                      </span>
                    </label>
                  ))}
              </div>
            </section>
          </aside>
        </div>
        <div className="form-bottom">
          <span>
            {changed
              ? "Есть несохранённые изменения"
              : "Все поля можно заполнить позже"}
          </span>
          <Button
            type="submit"
            color="neutral"
            disabled={Boolean(initial.id) && !changed}
            loading={busy}
          >
            Сохранить
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
function Dictionaries({
  data,
  onSaved,
}: {
  data: Catalogue;
  onSaved: (d: Catalogue) => void;
}) {
  const [kind, setKind] = useState<"topics" | "tags">("topics");
  const [name, setName] = useState("");
  const [editing, setEditing] = useState("");
  const [error, setError] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(
    null,
  );
  async function run(operation: string, id = "") {
    setBusy(true);
    setError(null);
    try {
      const r = await command({
        action: "dictionary",
        kind,
        operation,
        id,
        name,
        revision: data.revision,
      });
      onSaved(r.state);
      setName("");
      setEditing("");
      setDeleting(null);
    } catch (err) {
      setError(err as Failure);
    } finally {
      setBusy(false);
    }
  }
  const items =
    kind === "topics" ? data.topics : data.tags.filter((t) => t.selectable);
  return (
    <>
      <header className="page-heading">
        <div>
          <h1>Справочники</h1>
          <p>Тематики каталога и технологии, которые использует команда.</p>
        </div>
      </header>
      <div className="topic-tabs dictionary-tabs">
        {(["topics", "tags"] as const).map((k) => (
          <button
            key={k}
            className={kind === k ? "current" : ""}
            onClick={() => {
              setKind(k);
              setName("");
              setEditing("");
              setError(null);
            }}
          >
            {k === "topics" ? "Тематики" : "Теги"}
          </button>
        ))}
      </div>
      <Box sx={{ maxWidth: 760 }}>
        {error && <FailureMessage error={error} />}
        <form
          className="dictionary-add"
          onSubmit={(e) => {
            e.preventDefault();
            void run(editing ? "rename" : "add", editing);
          }}
        >
          <label className="field">
            <span>
              {editing
                ? "Новое название тематики"
                : kind === "topics"
                  ? "Новая тематика"
                  : "Добавить тег"}
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                kind === "topics"
                  ? "Название тематики"
                  : "Название технологии или интеграции"
              }
            />
          </label>
          <Button type="submit" color="neutral" loading={busy}>
            {editing ? "Сохранить" : "Добавить"}
          </Button>
          {editing && (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setEditing("");
                setName("");
              }}
            >
              Отмена
            </button>
          )}
        </form>
        <p className="dictionary-note">
          {kind === "topics"
            ? "Одна страница может относиться к одной тематике. Без назначения — «Без темы»."
            : "Удалённый тег останется в старых карточках. Добавление того же имени вернёт его в список."}
        </p>
        <div className="dictionary-list">
          {items.map((item) => (
            <div className="dictionary-row" key={item.id}>
              <span>{item.name}</span>
              <div>
                {kind === "topics" && (
                  <button
                    className="icon-button"
                    aria-label={`Переименовать ${item.name}`}
                    onClick={() => {
                      setEditing(item.id);
                      setName(item.name);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <Icon name="edit" size={17} />
                  </button>
                )}
                <button
                  className="icon-button danger"
                  aria-label={`Удалить ${item.name}`}
                  onClick={() => setDeleting(item)}
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
        {!items.length && (
          <p className="muted">
            {kind === "topics" ? "Тематик пока нет." : "Тегов пока нет."}
          </p>
        )}
      </Box>
      {deleting && (
        <Dialog
          title={kind === "topics" ? "Удалить тематику?" : "Удалить тег?"}
          onClose={() => {
            if (!busy) setDeleting(null);
          }}
        >
          <p>«{deleting.name}»</p>
          <p className="muted">
            {kind === "topics"
              ? `${countLabel(data.cards.filter((c) => c.topic === deleting.id).length)} перейдут в «Без темы». Карточки и материалы сохранятся.`
              : "Тег останется в существующих карточках, но станет недоступен для нового выбора."}
          </p>
          {error && <FailureMessage error={error} />}
          <div className="dialog-actions">
            <Button
              color="neutral"
              variant="outlined"
              disabled={busy}
              onClick={() => setDeleting(null)}
            >
              Отмена
            </Button>
            <Button
              color="error"
              loading={busy}
              onClick={() => void run("delete", deleting.id)}
            >
              Удалить
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [data, setData] = useState<Catalogue | null>(null);
  const [loadError, setLoadError] = useState<Failure | null>(null);
  const [pendingPath, setPendingPath] = useState("");
  const [confirmation, setConfirmation] = useState<{
    action: string;
    card: Card;
  } | null>(null);
  const [operationError, setOperationError] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [filters, setFilters] = useState<Query>({
    query: "",
    topic: "all",
    statuses: [],
    types: [],
    people: [],
  });
  const dirtyRef = useRef(false);
  const pathRef = useRef(path);
  useEffect(() => {
    pathRef.current = path;
  }, [path]);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/state");
      const r = await response.json();
      if (!response.ok) throw r;
      setData(r);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        (err as Failure).message
          ? (err as Failure)
          : {
              message:
                "Не удалось загрузить каталог. Проверьте, что локальный сервер запущен.",
            },
      );
    }
  }, []);
  // Initial I/O: state changes only after the HTTP response, never synchronously.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);
  const navigate = useCallback(
    (next: string) => {
      dirtyRef.current = false;
      window.history.pushState({}, "", next);
      setPath(next);
      setPendingPath("");
      window.scrollTo(0, 0);
      void refresh();
    },
    [refresh],
  );
  const go = useCallback(
    (next: string) => {
      if (dirtyRef.current) setPendingPath(next);
      else navigate(next);
    },
    [navigate],
  );
  useEffect(() => {
    const pop = () => {
      const next = window.location.pathname;
      if (dirtyRef.current) {
        window.history.pushState({}, "", pathRef.current);
        setPendingPath(next);
      } else {
        setPath(next);
        void refresh();
      }
    };
    const before = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      ) {
        const s = document.querySelector<HTMLInputElement>(
          ".search-field input",
        );
        if (s) {
          e.preventDefault();
          s.focus();
        }
      }
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("beforeunload", before);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("beforeunload", before);
      window.removeEventListener("keydown", shortcut);
    };
  }, [refresh]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  const card = data?.cards.find((c) => c.id === path.split("/")[2]);
  const isEdit = path === "/cards/new" || path.endsWith("/edit");
  function action(a: string, c: Card) {
    setOperationError(null);
    setConfirmation({ action: a, card: c });
  }
  async function execute() {
    if (!confirmation) return;
    setBusy(true);
    setOperationError(null);
    try {
      const r = await command({
        action: confirmation.action,
        id: confirmation.card.id,
        version: confirmation.card.version,
      });
      setData(r.state);
      setConfirmation(null);
      setToast(
        confirmation.action === "restore"
          ? "Карточка восстановлена"
          : confirmation.action === "purge"
            ? "Карточка удалена безвозвратно"
            : "Карточка перемещена в корзину",
      );
      navigate(
        confirmation.action === "restore" ? `/cards/${r.value}` : "/trash",
      );
    } catch (err) {
      setOperationError(err as Failure);
    } finally {
      setBusy(false);
    }
  }
  let content: ReactNode;
  if (!data)
    content = loadError ? (
      <div className="empty-state">
        <h1>Каталог недоступен</h1>
        <FailureMessage error={loadError} />
        <Button color="neutral" onClick={() => void refresh()}>
          Попробовать ещё раз
        </Button>
      </div>
    ) : (
      <div className="loading-state" role="status">
        <div className="skeleton" />
        <div className="skeleton" />
        <p>Загружаем страницы…</p>
      </div>
    );
  else if (path === "/")
    content = (
      <Catalog data={data} go={go} filters={filters} setFilters={setFilters} />
    );
  else if (path === "/dictionaries")
    content = <Dictionaries data={data} onSaved={setData} />;
  else if (path === "/trash") {
    const trash = data.cards.filter((c) => c.deletedAt);
    content = (
      <>
        <header className="page-heading">
          <div>
            <h1>
              Корзина <span className="heading-count">{trash.length}</span>
            </h1>
            <p>Удалённые карточки хранятся здесь, пока вы не решите иначе.</p>
          </div>
        </header>
        {trash.length ? (
          <div className="trash-list">
            {trash.map((c) => (
              <div className="trash-row" key={c.id}>
                <a
                  className="trash-identity"
                  href={`/cards/${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(`/cards/${c.id}`);
                  }}
                >
                  <Preview card={c} />
                  <div>
                    <h2>{title(c)}</h2>
                    <Status value={c.status} />
                  </div>
                </a>
                <div className="actions">
                  <Button
                    color="neutral"
                    variant="outlined"
                    onClick={() => action("restore", c)}
                  >
                    Восстановить
                  </Button>
                  <button
                    className="icon-button danger"
                    aria-label={`Удалить безвозвратно: ${title(c)}`}
                    onClick={() => action("purge", c)}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-symbol">
              <Icon name="trash" size={32} />
            </div>
            <h2>В корзине ничего нет</h2>
            <p>
              Удалённые карточки появятся здесь.
              <br />
              Их можно будет восстановить в любой момент.
            </p>
            <Button color="neutral" variant="outlined" onClick={() => go("/")}>
              В каталог
            </Button>
          </div>
        )}
      </>
    );
  } else if (isEdit && (path === "/cards/new" || (card && !card.deletedAt)))
    content = (
      <CardForm
        key={path}
        initial={card || emptyCard()}
        data={data}
        go={go}
        dirtyRef={dirtyRef}
        onSaved={(state, id) => {
          setData(state);
          setToast("Карточка сохранена");
          navigate(`/cards/${id}`);
        }}
      />
    );
  else if (card && path === `/cards/${card.id}`)
    content = <Detail card={card} data={data} go={go} action={action} />;
  else
    content = (
      <div className="empty-state">
        <h1>Страница не найдена</h1>
        <p>Возможно, карточка была удалена.</p>
        <Button color="neutral" onClick={() => go("/")}>
          В каталог
        </Button>
      </div>
    );
  return (
    <div
      className={path === "/" ? "app-shell catalog-shell" : "app-shell"}
      data-ui
    >
      <a className="skip-link" href="#main">
        К содержимому
      </a>
      <aside className="sidebar">
        <nav className="sidebar-nav" aria-label="Основная навигация">
          <a
            href="/"
            className="sidebar-logo"
            aria-label="Каталог"
            aria-current={path === "/" ? "page" : undefined}
            title="Каталог"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              go("/");
            }}
          >
            <CatalogIcon name="logo" />
          </a>
          <div className="sidebar-actions">
            {([
              { path: "/dictionaries", name: "Справочники", icon: "settings" },
              { path: "/trash", name: "Корзина", icon: "trash" },
            ] as const).map((link) => (
              <a
                key={link.path}
                href={link.path}
                aria-label={link.name}
                aria-current={path === link.path ? "page" : undefined}
                title={link.name}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  go(link.path);
                }}
              >
                <CatalogIcon name={link.icon} />
                {link.path === "/trash" &&
                  Boolean(data?.cards.some((card) => card.deletedAt)) && (
                    <span className="nav-count">
                      {data?.cards.filter((card) => card.deletedAt).length}
                    </span>
                  )}
              </a>
            ))}
          </div>
        </nav>
        <div className="sidebar-profile" aria-hidden="true">
          <CatalogIcon name="profile" />
        </div>
      </aside>
      <main id="main" className="main-content">
        {loadError && data && <FailureMessage error={loadError} />}
        {content}
      </main>
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={18} />
          {toast}
          <button aria-label="Закрыть уведомление" onClick={() => setToast("")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      {pendingPath && (
        <Dialog
          title="Выйти без сохранения?"
          onClose={() => setPendingPath("")}
        >
          <p>
            У вас есть несохранённые изменения. Если выйти, они будут потеряны.
          </p>
          <div className="dialog-actions">
            <Button
              color="neutral"
              variant="outlined"
              onClick={() => setPendingPath("")}
            >
              Продолжить редактирование
            </Button>
            <Button color="neutral" onClick={() => navigate(pendingPath)}>
              Выйти без сохранения
            </Button>
          </div>
        </Dialog>
      )}
      {confirmation && (
        <Dialog
          title={
            confirmation.action === "purge"
              ? "Удалить безвозвратно?"
              : confirmation.action === "restore"
                ? "Восстановить карточку?"
                : "Переместить в корзину?"
          }
          onClose={() => {
            if (!busy) setConfirmation(null);
          }}
        >
          <p>«{title(confirmation.card)}»</p>
          <p className="muted">
            {confirmation.action === "purge"
              ? "Карточку нельзя будет восстановить. Внешние страницы и материалы сохранятся."
              : confirmation.action === "restore"
                ? "Карточка вернётся на прежнее место в каталоге."
                : "Карточку можно будет восстановить. Внешние страницы и материалы сохранятся."}
          </p>
          {operationError && <FailureMessage error={operationError} />}
          <div className="dialog-actions">
            <Button
              color="neutral"
              variant="outlined"
              disabled={busy}
              onClick={() => setConfirmation(null)}
            >
              Отмена
            </Button>
            <Button
              color={confirmation.action === "restore" ? "neutral" : "error"}
              loading={busy}
              onClick={() => void execute()}
            >
              {confirmation.action === "purge"
                ? "Удалить безвозвратно"
                : confirmation.action === "restore"
                  ? "Восстановить"
                  : "Удалить"}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
