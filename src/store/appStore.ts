import { create } from "zustand";
import type { Editor } from "@tiptap/react";
import type { Theme, RibbonTab, AIMessage, AIDetectionResult, AppSettings } from "../types";

function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem("wordai_settings");
    if (stored) {
      const parsed = JSON.parse(stored) as Record<string, unknown>;
      // Migrate old apiKey → aiProviderKeys
      if (typeof parsed.apiKey === "string" && !parsed.aiProviderKeys) {
        return {
          aiProvider: "anthropic",
          aiProviderKeys: { anthropic: parsed.apiKey as string },
          aiModel: (parsed.aiModel as string) ?? "claude-sonnet-4-5",
          zoom: (parsed.zoom as number) ?? 100,
          defaultFontFamily: (parsed.defaultFontFamily as string) ?? "Calibri",
          defaultFontSize: (parsed.defaultFontSize as string) ?? "12",
          showRuler: (parsed.showRuler as boolean) ?? true,
          spellCheck: (parsed.spellCheck as boolean) ?? true,
          autosave: (parsed.autosave as boolean) ?? false,
        };
      }
      return parsed as unknown as AppSettings;
    }
  } catch {}
  return {
    aiProvider: "anthropic",
    aiProviderKeys: {},
    aiModel: "claude-sonnet-4-5",
    zoom: 100,
    defaultFontFamily: "Calibri",
    defaultFontSize: "12",
    showRuler: true,
    spellCheck: true,
    autosave: false,
  };
}

function saveSettings(s: AppSettings) {
  try {
    localStorage.setItem("wordai_settings", JSON.stringify(s));
  } catch {}
}

interface AppState {
  theme: Theme;
  toggleTheme: () => void;

  activeTab: RibbonTab;
  setActiveTab: (tab: RibbonTab) => void;

  showFileBackstage: boolean;
  setShowFileBackstage: (v: boolean) => void;

  showAIModal: boolean;
  setShowAIModal: (v: boolean) => void;

  showSettingsModal: boolean;
  setShowSettingsModal: (v: boolean) => void;

  editor: Editor | null;
  setEditor: (e: Editor | null) => void;

  documentTitle: string;
  setDocumentTitle: (t: string) => void;

  filePath: string | null;
  setFilePath: (p: string | null) => void;

  isDirty: boolean;
  setIsDirty: (d: boolean) => void;

  wordCount: number;
  setWordCount: (n: number) => void;

  charCount: number;
  setCharCount: (n: number) => void;

  pageCount: number;
  setPageCount: (n: number) => void;

  currentFontFamily: string;
  setCurrentFontFamily: (f: string) => void;

  currentFontSize: string;
  setCurrentFontSize: (s: string) => void;

  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;

  aiMessages: AIMessage[];
  addAIMessage: (m: AIMessage) => void;
  clearAIMessages: () => void;

  aiDetectionResult: AIDetectionResult | null;
  setAIDetectionResult: (r: AIDetectionResult | null) => void;

  isAILoading: boolean;
  setIsAILoading: (v: boolean) => void;

  aiDetectionLoading: boolean;
  setAIDetectionLoading: (v: boolean) => void;

  showDetectionHighlights: boolean;
  setShowDetectionHighlights: (v: boolean) => void;

  quickAIInput: string;
  setQuickAIInput: (s: string) => void;

  systemFonts: string[];
  setSystemFonts: (fonts: string[]) => void;

  codeModeActive: boolean;
  setCodeModeActive: (v: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: "dark",
  toggleTheme: () =>
    set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

  activeTab: "Home",
  setActiveTab: (tab) => set({ activeTab: tab }),

  showFileBackstage: false,
  setShowFileBackstage: (v) => set({ showFileBackstage: v }),

  showAIModal: false,
  setShowAIModal: (v) => set({ showAIModal: v }),

  showSettingsModal: false,
  setShowSettingsModal: (v) => set({ showSettingsModal: v }),

  editor: null,
  setEditor: (e) => set({ editor: e }),

  documentTitle: "Document1",
  setDocumentTitle: (t) => set({ documentTitle: t }),

  filePath: null,
  setFilePath: (p) => set({ filePath: p }),

  isDirty: false,
  setIsDirty: (d) => set({ isDirty: d }),

  wordCount: 0,
  setWordCount: (n) => set({ wordCount: n }),

  charCount: 0,
  setCharCount: (n) => set({ charCount: n }),

  pageCount: 1,
  setPageCount: (n) => set({ pageCount: n }),

  currentFontFamily: "Calibri",
  setCurrentFontFamily: (f) => set({ currentFontFamily: f }),

  currentFontSize: "12",
  setCurrentFontSize: (s) => set({ currentFontSize: s }),

  settings: loadSettings(),
  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    saveSettings(next);
    set({ settings: next });
  },

  aiMessages: [],
  addAIMessage: (m) => set((s) => ({ aiMessages: [...s.aiMessages, m] })),
  clearAIMessages: () => set({ aiMessages: [] }),

  aiDetectionResult: null,
  setAIDetectionResult: (r) => set({ aiDetectionResult: r }),

  isAILoading: false,
  setIsAILoading: (v) => set({ isAILoading: v }),

  aiDetectionLoading: false,
  setAIDetectionLoading: (v) => set({ aiDetectionLoading: v }),

  showDetectionHighlights: false,
  setShowDetectionHighlights: (v) => set({ showDetectionHighlights: v }),

  quickAIInput: "",
  setQuickAIInput: (s) => set({ quickAIInput: s }),

  systemFonts: [],
  setSystemFonts: (fonts) => set({ systemFonts: fonts }),

  codeModeActive: false,
  setCodeModeActive: (v) => set({ codeModeActive: v }),
}));
