export type Theme = "dark" | "light";

export type RibbonTab =
  | "File"
  | "Home"
  | "AI"
  | "Insert"
  | "Design"
  | "Layout"
  | "References"
  | "Mailings"
  | "Review"
  | "View"
  | "Help";

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface AIDetectionSentence {
  text: string;
  score: "ai" | "human" | "mixed";
  confidence: number;
}

export interface AIDetectionResult {
  aiGenerated: number;
  humanWritten: number;
  mixed: number;
  sentences: AIDetectionSentence[];
  analyzed: boolean;
}

export interface AppSettings {
  aiProvider: string;
  aiProviderKeys: Record<string, string>;
  aiModel: string;
  zoom: number;
  defaultFontFamily: string;
  defaultFontSize: string;
  showRuler: boolean;
  spellCheck: boolean;
  autosave: boolean;
}

export interface ExportFormat {
  label: string;
  ext: string;
  pandocFormat?: string;
  mime: string;
  description: string;
}

export const EXPORT_FORMATS: ExportFormat[] = [
  { label: "PDF Document", ext: "pdf", pandocFormat: "pdf", mime: "application/pdf", description: ".pdf" },
  { label: "XPS Document", ext: "xps", pandocFormat: "ms", mime: "application/oxps", description: ".xps" },
  { label: "Word Document", ext: "docx", pandocFormat: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", description: ".docx" },
  { label: "Word Macro-Enabled", ext: "docm", pandocFormat: "docx", mime: "application/vnd.ms-word.document.macroEnabled.12", description: ".docm" },
  { label: "Word 97-2003", ext: "doc", pandocFormat: "doc", mime: "application/msword", description: ".doc" },
  { label: "Word Template", ext: "dotx", pandocFormat: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.template", description: ".dotx" },
  { label: "Word Macro Template", ext: "dotm", pandocFormat: "docx", mime: "application/vnd.ms-word.template.macroEnabled.12", description: ".dotm" },
  { label: "Word 97 Template", ext: "dot", pandocFormat: "doc", mime: "application/msword", description: ".dot" },
  { label: "Single File Web Page", ext: "mhtml", pandocFormat: null as unknown as string, mime: "multipart/related", description: ".mhtml" },
  { label: "Web Page", ext: "html", pandocFormat: "html", mime: "text/html", description: ".html" },
  { label: "OpenDocument Text", ext: "odt", pandocFormat: "odt", mime: "application/vnd.oasis.opendocument.text", description: ".odt" },
  { label: "Rich Text Format", ext: "rtf", pandocFormat: "rtf", mime: "application/rtf", description: ".rtf" },
  { label: "Plain Text", ext: "txt", pandocFormat: "plain", mime: "text/plain", description: ".txt" },
  { label: "Word XML Document", ext: "xml", pandocFormat: "docx", mime: "application/xml", description: ".xml" },
  { label: "WPS Writer Document", ext: "wps", pandocFormat: "odt", mime: "application/vnd.ms-works", description: ".wps" },
];

export const SYSTEM_FONTS = [
  "Arial",
  "Arial Black",
  "Calibri",
  "Cambria",
  "Comic Sans MS",
  "Consolas",
  "Constantia",
  "Corbel",
  "Courier New",
  "Franklin Gothic Medium",
  "Georgia",
  "Impact",
  "Lucida Console",
  "Lucida Sans Unicode",
  "Microsoft Sans Serif",
  "Palatino Linotype",
  "Segoe UI",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
];

export const FONT_SIZES = [
  "8", "9", "10", "11", "12", "14", "16", "18", "20", "22",
  "24", "26", "28", "36", "48", "72",
];
