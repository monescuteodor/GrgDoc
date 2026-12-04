import { useState } from "react";
import { CheckSquare, MessageCircle, Languages, Loader, X } from "lucide-react";
import { useAppStore } from "../../../store/appStore";
import { getProvider } from "../../../lib/ai";

const TARGET_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ro", label: "Romanian" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "es", label: "Spanish" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "nl", label: "Dutch" },
  { code: "pl", label: "Polish" },
  { code: "ru", label: "Russian" },
  { code: "zh", label: "Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "ar", label: "Arabic" },
  { code: "tr", label: "Turkish" },
];

/** Get HTML of the browser's current selection (reflects TipTap selection in DOM) */
function getDOMSelectionHTML(): string {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return "";
  const range = sel.getRangeAt(0);
  const div = document.createElement("div");
  div.appendChild(range.cloneContents());
  return div.innerHTML;
}

export default function ReviewTab() {
  const { wordCount, charCount, editor, settings } = useAppStore();
  const [spellCheckOn, setSpellCheckOn] = useState(true);

  // Translate state
  const [showTranslate, setShowTranslate] = useState(false);
  const [targetLang, setTargetLang] = useState("en");
  const [sourceHTML, setSourceHTML] = useState("");      // HTML sent to AI (preserves structure)
  const [sourcePreview, setSourcePreview] = useState(""); // plain text shown in modal
  const [translating, setTranslating] = useState(false);
  const [translatedHTML, setTranslatedHTML] = useState("");
  const [selectionRange, setSelectionRange] = useState<{ from: number; to: number } | null>(null);

  function spellCheck() {
    const newVal = !spellCheckOn;
    setSpellCheckOn(newVal);
    const page = document.querySelector(".tiptap-editor") as HTMLElement;
    if (page) {
      page.setAttribute("spellcheck", String(newVal));
      page.blur();
      page.focus();
    }
  }

  function showWordCount() {
    if (!editor) return;
    const text = editor.getText();
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
    const paragraphs = editor.getHTML().split(/<\/p>|<\/h[1-6]>/).filter((p) => p.trim().length > 0).length;
    alert(
      `Word Count\n\nWords: ${words}\nCharacters (no spaces): ${charsNoSpaces}\nCharacters (with spaces): ${text.length}\nSentences: ${sentences}\nParagraphs: ${paragraphs}`
    );
  }

  function openTranslate() {
    if (!editor) return;
    const { state } = editor;
    let html = "";
    let preview = "";
    let range: { from: number; to: number } | null = null;

    if (!state.selection.empty) {
      const { from, to } = state.selection;
      // Try to get HTML from the browser DOM selection (preserves formatting tags)
      html = getDOMSelectionHTML();
      // Fallback: plain text if DOM selection is gone
      if (!html) html = `<p>${state.doc.textBetween(from, to, " ")}</p>`;
      preview = state.doc.textBetween(from, to, " ");
      range = { from, to };
    } else {
      // No selection — use full document HTML
      html = editor.getHTML();
      preview = editor.getText().slice(0, 300);
    }

    if (!html.trim() || html === "<p></p>") {
      alert("Select text to translate, or write something first.");
      return;
    }

    setSourceHTML(html);
    setSourcePreview(preview);
    setSelectionRange(range);
    setTranslatedHTML("");
    setShowTranslate(true);
  }

  async function doTranslate() {
    if (!sourceHTML.trim()) return;
    const providerId = settings.aiProvider ?? "anthropic";
    const apiKey = settings.aiProviderKeys?.[providerId] ?? "";
    if (!apiKey) {
      alert("Add an API key in File > Settings first.");
      return;
    }
    setTranslating(true);
    setTranslatedHTML("");
    try {
      const provider = getProvider(providerId);
      const targetLabel = TARGET_LANGUAGES.find((l) => l.code === targetLang)?.label ?? targetLang;

      const prompt =
        `Translate the text content in the following HTML to ${targetLabel}.\n` +
        `RULES:\n` +
        `- Keep ALL HTML tags exactly as they are\n` +
        `- Only translate the visible text between the tags\n` +
        `- Do NOT add, remove, or modify any HTML tags or attributes\n` +
        `- Do NOT change the document structure (headings stay headings, lists stay lists)\n` +
        `- Output ONLY the translated HTML, nothing else\n\n` +
        `HTML:\n${sourceHTML}`;

      let result = "";
      if (provider.isOpenAICompat) {
        const res = await fetch(`${provider.baseUrl}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({ model: settings.aiModel, max_tokens: 4096, messages: [{ role: "user", content: prompt }] }),
        });
        const data = await res.json() as { choices?: Array<{ message?: { content?: string } }> };
        result = data.choices?.[0]?.message?.content ?? "";
      } else {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({ model: settings.aiModel, max_tokens: 4096, messages: [{ role: "user", content: prompt }] }),
        });
        const data = await res.json() as { content?: Array<{ text?: string }> };
        result = data.content?.[0]?.text ?? "";
      }
      // Strip markdown code fences if AI wrapped the HTML in them
      result = result.trim().replace(/^```html?\n?/i, "").replace(/\n?```$/, "").trim();
      setTranslatedHTML(result);
    } catch (err) {
      setTranslatedHTML(`<p style="color:red">Error: ${err instanceof Error ? err.message : String(err)}</p>`);
    } finally {
      setTranslating(false);
    }
  }

  function applyTranslation() {
    if (!editor || !translatedHTML) return;
    if (selectionRange) {
      editor.chain().focus().insertContentAt(selectionRange, translatedHTML).run();
    } else {
      // Replace full document
      editor.commands.setContent(translatedHTML);
    }
    setShowTranslate(false);
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button
            className={`rb ${spellCheckOn ? "active" : ""}`}
            onClick={spellCheck}
            title={spellCheckOn ? "Spelling ON — click to disable" : "Spelling OFF — click to enable"}
            style={spellCheckOn ? { color: "var(--accent)" } : {}}
          >
            <CheckSquare size={18} />
            <span style={{ fontSize: 10 }}>Spelling {spellCheckOn ? "✓" : "✗"}</span>
          </button>
          <button className="rb" onClick={showWordCount} title="Word Count">
            <MessageCircle size={18} />
            <span style={{ fontSize: 10 }}>Word Count</span>
          </button>
        </div>
        <span className="ribbon-group-label">Proofing</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" title="Translate selected text" onClick={openTranslate}>
            <Languages size={18} />
            <span>Translate</span>
          </button>
        </div>
        <span className="ribbon-group-label">Language</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "0 16px", fontSize: 12, color: "var(--text-secondary)" }}>
        <span>Words: <strong style={{ color: "var(--text)" }}>{wordCount}</strong></span>
        <span>Characters: <strong style={{ color: "var(--text)" }}>{charCount}</strong></span>
      </div>

      {/* Translate Modal */}
      {showTranslate && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowTranslate(false); }}>
          <div className="modal" style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Languages size={16} style={{ color: "var(--accent)" }} />
                <span className="modal-title">Translate</span>
              </div>
              <button onClick={() => setShowTranslate(false)} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: 4 }}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Source preview */}
              <div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 4 }}>
                  Source — <span style={{ color: "var(--accent)" }}>Auto-detect</span>
                  {selectionRange ? " (selection)" : " (full document)"}
                </div>
                <div style={{
                  background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 6,
                  padding: "8px 10px", fontSize: 12, color: "var(--text)", maxHeight: 100, overflowY: "auto",
                  lineHeight: 1.5, whiteSpace: "pre-wrap",
                }}>
                  {sourcePreview.slice(0, 300)}{sourcePreview.length > 300 ? "…" : ""}
                </div>
              </div>

              {/* Target language */}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, color: "var(--text-secondary)", whiteSpace: "nowrap" }}>Translate to:</span>
                <select
                  className="ri-select"
                  style={{ flex: 1 }}
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                >
                  {TARGET_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
                <button
                  className="btn-primary"
                  onClick={doTranslate}
                  disabled={translating}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 14px" }}
                >
                  {translating ? <Loader size={14} style={{ animation: "spin 0.7s linear infinite" }} /> : <Languages size={14} />}
                  {translating ? "Translating…" : "Translate"}
                </button>
              </div>

              {/* Result preview */}
              {translatedHTML && (
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 4 }}>
                    Translation ({TARGET_LANGUAGES.find((l) => l.code === targetLang)?.label}) — preview:
                  </div>
                  <div
                    style={{
                      background: "var(--surface)", border: "1px solid var(--accent)", borderRadius: 6,
                      padding: "8px 10px", fontSize: 12, color: "var(--text)", maxHeight: 160, overflowY: "auto",
                      lineHeight: 1.5,
                    }}
                    dangerouslySetInnerHTML={{ __html: translatedHTML }}
                  />
                </div>
              )}
            </div>
            {translatedHTML && (
              <div className="modal-footer" style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="btn-secondary" onClick={() => setShowTranslate(false)}>Cancel</button>
                <button className="btn-primary" onClick={applyTranslation}>
                  {selectionRange ? "Replace selection" : "Replace document"}
                </button>
              </div>
        )}
          </div>
        </div>
      )}
    </>
  );
}
