import { HelpCircle, ExternalLink, Info, Keyboard } from "lucide-react";
import { useAppStore } from "../../../store/appStore";

const SHORTCUTS = [
  { key: "Ctrl+B", action: "Bold" },
  { key: "Ctrl+I", action: "Italic" },
  { key: "Ctrl+U", action: "Underline" },
  { key: "Ctrl+Z", action: "Undo" },
  { key: "Ctrl+Y", action: "Redo" },
  { key: "Ctrl+S", action: "Save" },
  { key: "Ctrl+N", action: "New Document" },
  { key: "Ctrl+O", action: "Open Document" },
  { key: "Ctrl+P", action: "Print" },
];

export default function HelpTab() {
  const { setShowSettingsModal, setShowFileBackstage } = useAppStore();

  function showShortcuts() {
    const msg = SHORTCUTS.map((s) => `${s.key.padEnd(14)} ${s.action}`).join("\n");
    alert(`Keyboard Shortcuts\n\n${msg}`);
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" title="Help" onClick={() => alert("GrgDoc v1.0.0\nAI-powered document editor built with Tauri + React.\n\nGet started:\n1. Add your API key in File > Settings\n2. Use the AI tab to write and improve text\n3. Use the Detection Widget to analyze text")}>
            <HelpCircle size={18} />
            <span>Help</span>
          </button>
        </div>
        <span className="ribbon-group-label">Help</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={showShortcuts} title="Keyboard Shortcuts">
            <Keyboard size={18} />
            <span style={{ fontSize: 10 }}>Shortcuts</span>
          </button>
        </div>
        <span className="ribbon-group-label">Reference</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button
            className="rb"
            onClick={() => setShowSettingsModal(true)}
            title="Settings"
          >
            <Info size={18} />
            <span>Settings</span>
          </button>
        </div>
        <span className="ribbon-group-label">Options</span>
      </div>

      <div
        style={{
          display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "0 20px", fontSize: 11, color: "var(--text-muted)",
          gap: 2,
        }}
      >
        <span>GrgDoc v1.0.0</span>
        <span>Powered by AI</span>
        <span>Built with Tauri + React</span>
      </div>
    </>
  );
}
