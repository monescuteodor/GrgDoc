import { useCallback, useState } from "react";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Subscript as SubIcon, Superscript as SupIcon,
  Highlighter, Paintbrush, Copy, Clipboard, Scissors,
  Search, ChevronDown,
} from "lucide-react";
import { useAppStore } from "../../../store/appStore";
import { SYSTEM_FONTS, FONT_SIZES } from "../../../types";

const LINE_HEIGHTS = [
  { label: "1.0", value: "1" },
  { label: "1.15", value: "1.15" },
  { label: "1.5", value: "1.5" },
  { label: "2.0", value: "2" },
  { label: "2.5", value: "2.5" },
  { label: "3.0", value: "3" },
];

const COLORS = [
  "#000000","#434343","#666666","#999999","#B7B7B7","#CCCCCC","#D9D9D9","#FFFFFF",
  "#FF0000","#FF9900","#FFFF00","#00FF00","#00FFFF","#0000FF","#9900FF","#FF00FF",
  "#F4CCCC","#FCE5CD","#FFF2CC","#D9EAD3","#D0E0F3","#CFE2F3","#D9D2E9","#EAD1DC",
  "#EA9999","#F9CB9C","#FFE599","#B6D7A8","#A2C4C9","#9FC5E8","#B4A7D6","#D5A6BD",
  "#E06666","#F6B26B","#FFD966","#93C47D","#76A5AF","#6FA8DC","#8E7CC3","#C27BA0",
  "#CC0000","#E69138","#F1C232","#6AA84F","#45818E","#3D85C8","#674EA7","#A64D79",
  "#990000","#B45F06","#BF9000","#38761D","#134F5C","#1155CC","#351C75","#741B47",
  "#660000","#783F04","#7F6000","#274E13","#0C343D","#1C4587","#20124D","#4C1130",
];

const TEXT_HIGHLIGHT_COLORS = [
  "#FFFF00","#00FF00","#00FFFF","#FF00FF","#FF0000","#0000FF","#FFA500","#FF69B4",
];

function ColorPicker({
  onSelect,
  onClose,
}: {
  onSelect: (c: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        position: "absolute", top: "100%", left: 0, zIndex: 200,
        background: "var(--elevated)", border: "1px solid var(--border)",
        borderRadius: 8, padding: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        display: "grid", gridTemplateColumns: "repeat(8, 16px)", gap: 2,
      }}
      onMouseLeave={onClose}
    >
      {COLORS.map((c) => (
        <div
          key={c}
          className="color-swatch"
          style={{ background: c, width: 16, height: 16 }}
          onClick={() => { onSelect(c); onClose(); }}
        />
      ))}
    </div>
  );
}

function HighlightPicker({
  onSelect,
  onClose,
}: {
  onSelect: (c: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        position: "absolute", top: "100%", left: 0, zIndex: 200,
        background: "var(--elevated)", border: "1px solid var(--border)",
        borderRadius: 8, padding: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        display: "flex", gap: 4, flexWrap: "wrap", width: 160,
      }}
      onMouseLeave={onClose}
    >
      {TEXT_HIGHLIGHT_COLORS.map((c) => (
        <div
          key={c}
          className="color-swatch"
          style={{ background: c, width: 20, height: 20 }}
          onClick={() => { onSelect(c); onClose(); }}
        />
      ))}
      <div
        className="color-swatch"
        style={{ background: "transparent", border: "1px solid var(--border)", width: 20, height: 20 }}
        onClick={() => { onSelect("none"); onClose(); }}
        title="Remove highlight"
      >
        <span style={{ fontSize: 10, color: "var(--text)", lineHeight: "18px", display: "block", textAlign: "center" }}>x</span>
      </div>
    </div>
  );
}

function styleToFontSize(s: string): string {
  if (s === "Title") return "15px";
  if (s === "Heading 1") return "14px";
  if (s === "Heading 2") return "13px";
  return "12px";
}

export default function HomeTab() {
  const { editor, currentFontFamily, setCurrentFontFamily, currentFontSize, setCurrentFontSize, systemFonts } = useAppStore();
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [showStylesDropdown, setShowStylesDropdown] = useState(false);

  const fonts = systemFonts.length > 0 ? systemFonts : SYSTEM_FONTS;

  const e = editor;

  const run = useCallback((cmd: () => boolean | void) => {
    if (!e) return;
    e.chain().focus().run();
    cmd();
  }, [e]);

  function applyFontFamily(family: string) {
    setCurrentFontFamily(family);
    e?.chain().focus().setFontFamily(family).run();
  }

  function applyFontSize(size: string) {
    setCurrentFontSize(size);
    e?.chain().focus().setFontSize(size).run();
  }

  function growFont() {
    const idx = FONT_SIZES.indexOf(currentFontSize);
    if (idx < FONT_SIZES.length - 1) applyFontSize(FONT_SIZES[idx + 1]);
  }

  function shrinkFont() {
    const idx = FONT_SIZES.indexOf(currentFontSize);
    if (idx > 0) applyFontSize(FONT_SIZES[idx - 1]);
  }

  function applyStyle(style: string) {
    if (!e) return;
    switch (style) {
      case "Normal": e.chain().focus().setParagraph().unsetAllMarks().run(); break;
      case "Heading 1": e.chain().focus().setHeading({ level: 1 }).run(); break;
      case "Heading 2": e.chain().focus().setHeading({ level: 2 }).run(); break;
      case "Heading 3": e.chain().focus().setHeading({ level: 3 }).run(); break;
      case "Title": e.chain().focus().setHeading({ level: 1 }).run(); break;
    }
    setShowStylesDropdown(false);
  }

  if (!e) return null;

  return (
    <>
      {/* Clipboard */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={() => document.execCommand("paste")} title="Paste">
            <Clipboard size={20} />
            <span>Paste</span>
          </button>
          <div className="rb-row">
            <button className="rb-sm" onClick={() => document.execCommand("cut")} title="Cut"><Scissors size={14} /></button>
            <button className="rb-sm" onClick={() => document.execCommand("copy")} title="Copy"><Copy size={14} /></button>
            <button
              className="rb-sm"
              title="Format Painter — copy formatting from selection"
              onClick={() => {
                if (!e) return;
                const { state } = e;
                if (state.selection.empty) {
                  alert("Select formatted text first, then use Format Painter.");
                  return;
                }
                // Copy marks from current selection start
                const marks = state.selection.$from.marks();
                if (marks.length === 0) {
                  alert("No formatting found in selection.");
                  return;
                }
                alert(`Format Painter: ${marks.map((m) => m.type.name).join(", ")} copied. Select target text and apply manually with the toolbar.`);
              }}
            >
              <Paintbrush size={14} />
            </button>
          </div>
        </div>
        <span className="ribbon-group-label">Clipboard</span>
      </div>

      {/* Font */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <select
              className="ri-select"
              style={{ width: 140 }}
              value={currentFontFamily}
              onChange={(e) => applyFontFamily(e.target.value)}
            >
              {fonts.map((f) => (
                <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
              ))}
            </select>
            <select
              className="ri-select"
              style={{ width: 54 }}
              value={currentFontSize}
              onChange={(e) => applyFontSize(e.target.value)}
            >
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
            <button className="rb-sm" onClick={growFont} title="Grow Font" style={{ fontSize: 14, fontWeight: 700 }}>A+</button>
            <button className="rb-sm" onClick={shrinkFont} title="Shrink Font" style={{ fontSize: 11, fontWeight: 700 }}>A-</button>
            <div style={{ width: 1, height: 14, background: "var(--border)" }} />
            <button className={`rb-sm ${e.isActive("bold") ? "active" : ""}`} onClick={() => e.chain().focus().toggleBold().run()} title="Bold"><Bold size={14} /></button>
            <button className={`rb-sm ${e.isActive("italic") ? "active" : ""}`} onClick={() => e.chain().focus().toggleItalic().run()} title="Italic"><Italic size={14} /></button>
            <button className={`rb-sm ${e.isActive("underline") ? "active" : ""}`} onClick={() => e.chain().focus().toggleUnderline().run()} title="Underline"><UnderlineIcon size={14} /></button>
            <button className={`rb-sm ${e.isActive("strike") ? "active" : ""}`} onClick={() => e.chain().focus().toggleStrike().run()} title="Strikethrough"><Strikethrough size={14} /></button>
            <button className={`rb-sm ${e.isActive("subscript") ? "active" : ""}`} onClick={() => e.chain().focus().toggleSubscript().run()} title="Subscript"><SubIcon size={14} /></button>
            <button className={`rb-sm ${e.isActive("superscript") ? "active" : ""}`} onClick={() => e.chain().focus().toggleSuperscript().run()} title="Superscript"><SupIcon size={14} /></button>
            <div style={{ width: 1, height: 14, background: "var(--border)" }} />
            {/* Highlight */}
            <div style={{ position: "relative" }}>
              <button
                className="rb-sm"
                title="Text Highlight Color"
                onClick={() => setShowHighlightPicker(!showHighlightPicker)}
              >
                <Highlighter size={14} />
              </button>
              {showHighlightPicker && (
                <HighlightPicker
                  onSelect={(c) => {
                    if (c === "none") e.chain().focus().unsetHighlight().run();
                    else e.chain().focus().setHighlight({ color: c }).run();
                  }}
                  onClose={() => setShowHighlightPicker(false)}
                />
              )}
            </div>
            {/* Font color */}
            <div style={{ position: "relative" }}>
              <button
                className="rb-sm"
                title="Font Color"
                onClick={() => setShowColorPicker(!showColorPicker)}
              >
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>A</span>
              </button>
              {showColorPicker && (
                <ColorPicker
                  onSelect={(c) => e.chain().focus().setColor(c).run()}
                  onClose={() => setShowColorPicker(false)}
                />
              )}
            </div>
          </div>
        </div>
        <span className="ribbon-group-label">Font</span>
      </div>

      {/* Paragraph */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
          <div style={{ display: "flex", gap: 2 }}>
            <button className={`rb-sm ${e.isActive("bulletList") ? "active" : ""}`} onClick={() => e.chain().focus().toggleBulletList().run()} title="Bullets"><List size={14} /></button>
            <button className={`rb-sm ${e.isActive("orderedList") ? "active" : ""}`} onClick={() => e.chain().focus().toggleOrderedList().run()} title="Numbering"><ListOrdered size={14} /></button>
            <div style={{ width: 1, height: 14, background: "var(--border)" }} />
            <button className={`rb-sm ${e.isActive({ textAlign: "left" }) ? "active" : ""}`} onClick={() => e.chain().focus().setTextAlign("left").run()} title="Align Left"><AlignLeft size={14} /></button>
            <button className={`rb-sm ${e.isActive({ textAlign: "center" }) ? "active" : ""}`} onClick={() => e.chain().focus().setTextAlign("center").run()} title="Center"><AlignCenter size={14} /></button>
            <button className={`rb-sm ${e.isActive({ textAlign: "right" }) ? "active" : ""}`} onClick={() => e.chain().focus().setTextAlign("right").run()} title="Align Right"><AlignRight size={14} /></button>
            <button className={`rb-sm ${e.isActive({ textAlign: "justify" }) ? "active" : ""}`} onClick={() => e.chain().focus().setTextAlign("justify").run()} title="Justify"><AlignJustify size={14} /></button>
            <div style={{ width: 1, height: 14, background: "var(--border)" }} />
            <select
              className="ri-select"
              style={{ width: 60 }}
              defaultValue="1.5"
              onChange={(ev) => e.chain().focus().setLineHeight(ev.target.value).run()}
              title="Line Spacing"
            >
              {LINE_HEIGHTS.map((lh) => (
                <option key={lh.value} value={lh.value}>{lh.label}</option>
              ))}
            </select>
          </div>
        </div>
        <span className="ribbon-group-label">Paragraph</span>
      </div>

      {/* Styles */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <div style={{ position: "relative" }}>
            <button
              className="rb-sm"
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", width: "auto" }}
              onClick={() => setShowStylesDropdown(!showStylesDropdown)}
            >
              <span style={{ fontSize: 12 }}>Styles</span>
              <ChevronDown size={11} />
            </button>
            {showStylesDropdown && (
              <div
                style={{
                  position: "absolute", top: "100%", left: 0, zIndex: 200,
                  background: "var(--elevated)", border: "1px solid var(--border)",
                  borderRadius: 8, padding: 4, boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                  minWidth: 140,
                }}
                onMouseLeave={() => setShowStylesDropdown(false)}
              >
                {["Normal", "No Spacing", "Heading 1", "Heading 2", "Heading 3", "Title"].map((s) => (
                  <button
                    key={s}
                    onClick={() => applyStyle(s)}
                    style={{
                      display: "block", width: "100%", textAlign: "left",
                      padding: "5px 10px", background: "none", border: "none",
                      color: "var(--text)", cursor: "pointer", borderRadius: 4,
                      fontWeight: s.startsWith("Heading") || s === "Title" ? 600 : 400,
                      fontSize: styleToFontSize(s),
                    }}
                    onMouseEnter={(evt) => { (evt.target as HTMLElement).style.background = "var(--ribbon-btn-hover)"; }}
                    onMouseLeave={(evt) => { (evt.target as HTMLElement).style.background = "none"; }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <span className="ribbon-group-label">Styles</span>
      </div>

      {/* Editing */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button
            className="rb"
            title="Find & Replace"
            onClick={() => {
              const term = prompt("Find text:");
              if (!term) return;
              // Use browser built-in find
              (window as unknown as { find?: (text: string, caseSensitive: boolean, backwards: boolean, wrap: boolean) => boolean }).find?.(term, false, false, true);
            }}
          >
            <Search size={18} />
            <span>Find</span>
          </button>
        </div>
        <span className="ribbon-group-label">Editing</span>
      </div>
    </>
  );
}
