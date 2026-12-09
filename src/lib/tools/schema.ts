export type FieldType = "text" | "date" | "time" | "number" | "select" | "textarea" | "checkbox";

export type ToolField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  def?: string;
  help?: string;
  placeholder?: string;
  group?: string;
};

export type ToolDef = {
  key: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  cost: number;
  fields: ToolField[];
  source: string;
};

export type ToolBlock =
  | { kind: "facts"; items: { label: string; value: string }[] }
  | { kind: "table"; title?: string; columns: string[]; rows: string[][]; highlight?: number }
  | { kind: "list"; title: string; items: string[]; style?: "bullet" | "number" }
  | { kind: "text"; title?: string; paragraphs: string[] }
  | { kind: "score"; label: string; value: number; max: number; note: string }
  | { kind: "chart-grid"; label: string; cells: { house: number; sign: string; signIndex: number; planets: string[] }[] };

export type ToolResult = {
  tool: string;
  title: string;
  subtitle: string;
  meta: string[];
  blocks: ToolBlock[];
};

export type ToolInput = Record<string, string>;
