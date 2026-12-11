import type { LucideIcon } from "lucide-react";

// A "learn more" text behind a header button: a chart's Cómo se calcula
// (ChartCard's infoTab) and the download's Diccionario.
export interface InfoTab {
  id: string;
  label: string;
  icon: LucideIcon;
  body: React.ReactNode;
}
