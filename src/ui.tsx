import type { CSSProperties, ComponentProps, HTMLAttributes } from "react";
import { Button as KitButton } from "./vendor/ic-kit/components/Button/Button";

export function Button({
  sx,
  ...props
}: ComponentProps<typeof KitButton> & { sx?: CSSProperties }) {
  return <KitButton {...props} style={{ ...props.style, ...sx }} />;
}
export function Box({
  sx,
  ...props
}: HTMLAttributes<HTMLDivElement> & { sx?: CSSProperties }) {
  return <div {...props} style={{ ...props.style, ...sx }} />;
}
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    trash: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7",
    settings: "M4 5h16 M4 12h16 M4 19h16 M8 3v4 M16 10v4 M10 17v4",
    plus: "M12 5v14 M5 12h14",
    search: "M21 21l-6-6 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
    chevron: "M8 10l4 4 4-4",
    arrow: "M19 12H5 M11 6l-6 6 6 6",
    external: "M14 3h7v7 M21 3L10 14 M10 3H3v18h18v-7",
    image: "M3 3h18v18H3z M3 16l6-6 5 5 3-3 4 4 M16 7h.01",
    close: "M6 6l12 12 M18 6L6 18",
    check: "M5 12l4 4L19 6",
    edit: "M15 4l5 5 M4 20l5-1L21 7l-4-4L5 15z",
    upload: "M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5",
    book: "M4 4h16v16H4z M9 4v16 M4 15h16",
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.grid} />
    </svg>
  );
}
const catalogIconSizes = {
  caret: 16,
  logo: 20,
  plus: 18,
  profile: 18,
  search: 18,
  settings: 18,
  trash: 18,
} as const;

export function CatalogIcon({ name }: { name: keyof typeof catalogIconSizes }) {
  const size = catalogIconSizes[name];
  return (
    <img src={`/catalog-icons/${name}.svg`} width={size} height={size} alt="" />
  );
}

export function Status({ value }: { value: string }) {
  const names: Record<string, string> = {
    Активен: "active",
    Черновик: "draft",
    "На поддержке": "support",
    "Требует проверки": "review",
    Архив: "archive",
    "Архив в паблике": "archive",
  };
  return (
    <span className={`status ${names[value] || "none"}`}>
      <span />
      {value || "Статус не выбран"}
    </span>
  );
}
