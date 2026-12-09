import type { WorkoutType } from "../../../shared/utils";

// Workout types for the radio buttons
export const TYPES: { value: WorkoutType, label: string }[] = [
  { value: "sixcount", label: "6-Count" },
  { value: "navyseals", label: "Navy Seals" },
  { value: "other", label: "Other" },
];

export const TYPE_LABELS = Object.fromEntries(
  TYPES.map((t) => [t.value, t.label])
) as Record<WorkoutType, string>;

// Time format for timers
export function formatTime(time: number) {
  const tenths = Math.max(Math.ceil(time * 10 - 1e-6), 0);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor((tenths % 600) / 10);
  const frac = tenths % 10;

  if (minutes === 0) return `${seconds}.${frac}`;
  
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
};

export function formatTimeSet(time: number) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
};

// Format date (e.g. "30/10/2026, 14:03")
const dateFormatter = new Intl.DateTimeFormat("en-gb", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
export const formatDate = (date: Date) => dateFormatter.format(date);

export function dateToISO(local: string): string {
  return new Date(local).toISOString();
};

// Date format for the input in history page
const pad = (n: number) => String(n).padStart(2, "0");
export function dateFromISO(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};