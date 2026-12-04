import { useState, useRef } from "react";
import { Palette, Type, Layout, FileText } from "lucide-react";

const THEMES = [
  { name: "Office", bg: "#FFFFFF", accent: "#4472C4" },
  { name: "Facet", bg: "#F9F9F9", accent: "#702A74" },
  { name: "Integral", bg: "#F4F4F4", accent: "#1F3864" },
  { name: "Ion", bg: "#FFFFFF", accent: "#215868" },
  { name: "Metro", bg: "#F7F9FC", accent: "#3B4F6C" },
  { name: "Retro", bg: "#F5F5F5", accent: "#7F5F52" },
];

const FONT_PAIRS = [
  { label: "Calibri", value: "Calibri, sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Garamond", value: "Garamond, serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
];

const SPACING_PRESETS = [
  { label: "Compact", lineHeight: "1.2", paragraphSpacing: "4px" },
  { label: "Normal", lineHeight: "1.5", paragraphSpacing: "8px" },
  { label: "Relaxed", lineHeight: "1.8", paragraphSpacing: "12px" },
  { label: "Double", lineHeight: "2.0", paragraphSpacing: "16px" },
];

const ACCENT_COLORS = [
  "#4472C4", "#ED7D31", "#A9D18E", "#FF4444",
  "#7030A0", "#00B0F0", "#FF0000", "#1F3864",
  "#70AD47", "#FFC000", "#000000", "#595959",
];

let watermarkEl: HTMLDivElement | null = null;

type DropdownPos = { top: number; left: number } | null;

export default function DesignTab() {
  const [colorsPos, setColorsPos] = useState<DropdownPos>(null);
  const [fontsPos, setFontsPos] = useState<DropdownPos>(null);
  const [spacingPos, setSpacingPos] = useState<DropdownPos>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  function openColors(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setColorsPos(colorsPos ? null : { top: r.bottom + 2, left: r.left });
    setFontsPos(null); setSpacingPos(null);
  }
  function openFonts(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setFontsPos(fontsPos ? null : { top: r.bottom + 2, left: r.left });
    setColorsPos(null); setSpacingPos(null);
  }
  function openSpacing(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setSpacingPos(spacingPos ? null : { top: r.bottom + 2, left: r.left });
    setColorsPos(null); setFontsPos(null);
  }
  function closeAll() {
    setColorsPos(null); setFontsPos(null); setSpacingPos(null);
  }

  function applyTheme(theme: typeof THEMES[0]) {
    const page = document.querySelector(".a4-page") as HTMLElement;
    if (page) page.style.background = theme.bg;
    document.documentElement.style.setProperty("--accent", theme.accent);
  }

  function applyAccentColor(color: string) {
    document.documentElement.style.setProperty("--accent", color);
    closeAll();
  }

  function applyFont(fontValue: string) {
    const editor = document.querySelector(".tiptap-editor") as HTMLElement;
    if (editor) editor.style.fontFamily = fontValue;
    closeAll();
  }

  function applySpacing(preset: typeof SPACING_PRESETS[0]) {
    const editor = document.querySelector(".tiptap-editor") as HTMLElement;
    if (editor) editor.style.lineHeight = preset.lineHeight;
    let styleEl = document.getElementById("spacing-style") as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "spacing-style";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `.tiptap-editor p { margin-bottom: ${preset.paragraphSpacing}; }`;
    closeAll();
  }

  function handleWatermark() {
    const text = prompt("Watermark text (empty to remove):", "DRAFT");
    if (text === null) return;
    if (watermarkEl) { watermarkEl.remove(); watermarkEl = null; }
    if (text.trim()) {
      const page = document.querySelector(".a4-page") as HTMLElement;
      if (!page) return;
      page.style.position = "relative";
      watermarkEl = document.createElement("div");
      watermarkEl.style.cssText = `
        position:absolute;top:50%;left:50%;
        transform:translate(-50%,-50%) rotate(-45deg);
        font-size:72px;font-weight:900;color:rgba(180,180,180,0.25);
        pointer-events:none;user-select:none;white-space:nowrap;
        z-index:0;letter-spacing:8px;font-family:Arial,sans-serif;
      `;
      watermarkEl.textContent = text.toUpperCase();
      page.appendChild(watermarkEl);
    }
  }

  const dropdownBase: React.CSSProperties = {
    position: "fixed", zIndex: 9999,
    background: "var(--surface)", border: "1px solid var(--border)",
    borderRadius: 6, boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
  };

  return (
    <>
      {/* Click-outside overlay */}
      {(colorsPos || fontsPos || spacingPos) && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9998 }} onClick={closeAll} />
      )}

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          {THEMES.map((t) => (
            <button key={t.name} className="rb" style={{ minWidth: 46 }} onClick={() => applyTheme(t)} title={t.name}>
              <div style={{ width: 24, height: 24, borderRadius: 4, background: `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)`, border: "1px solid var(--border)" }} />
              <span style={{ fontSize: 9 }}>{t.name}</span>
            </button>
          ))}
        </div>
        <span className="ribbon-group-label">Themes</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" title="Accent Colors" onClick={openColors}><Palette size={18} /><span>Colors</span></button>
          <button className="rb" title="Document Font" onClick={openFonts}><Type size={18} /><span>Fonts</span></button>
          <button className="rb" title="Paragraph Spacing" onClick={openSpacing}><Layout size={18} /><span>Spacing</span></button>
        </div>
        <span className="ribbon-group-label">Document Formatting</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" title="Watermark" onClick={handleWatermark}><FileText size={18} /><span>Watermark</span></button>
        </div>
        <span className="ribbon-group-label">Page Background</span>
      </div>

      {/* Colors dropdown */}
      {colorsPos && (
        <div style={{ ...dropdownBase, top: colorsPos.top, left: colorsPos.left, padding: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 4, marginBottom: 6 }}>
            {ACCENT_COLORS.map((c) => (
              <button key={c} onClick={() => applyAccentColor(c)}
                style={{ width: 24, height: 24, background: c, borderRadius: 4, border: "2px solid transparent", cursor: "pointer" }} title={c} />
            ))}
          </div>
          <input ref={colorInputRef} type="color" style={{ display: "none" }} onChange={(e) => applyAccentColor(e.target.value)} />
          <button onClick={() => colorInputRef.current?.click()}
            style={{ width: "100%", fontSize: 10, padding: "2px 4px", cursor: "pointer", background: "var(--surface-hover)", border: "1px solid var(--border)", borderRadius: 3, color: "var(--text-secondary)" }}>
            Custom…
          </button>
        </div>
      )}

      {/* Fonts dropdown */}
      {fontsPos && (
        <div style={{ ...dropdownBase, top: fontsPos.top, left: fontsPos.left, padding: 4, minWidth: 190 }}>
          {FONT_PAIRS.map((f) => (
            <button key={f.value} onClick={() => applyFont(f.value)}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "5px 10px", fontSize: 13, fontFamily: f.value, background: "none", border: "none", cursor: "pointer", color: "var(--text)", borderRadius: 4 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Spacing dropdown */}
      {spacingPos && (
        <div style={{ ...dropdownBase, top: spacingPos.top, left: spacingPos.left, padding: 4, minWidth: 150 }}>
          {SPACING_PRESETS.map((s) => (
            <button key={s.label} onClick={() => applySpacing(s)}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "5px 10px", fontSize: 12, background: "none", border: "none", cursor: "pointer", color: "var(--text)", borderRadius: 4 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}>
              <span style={{ fontWeight: 600 }}>{s.label}</span>
              <span style={{ fontSize: 10, color: "var(--text-secondary)", marginLeft: 6 }}>×{s.lineHeight}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
