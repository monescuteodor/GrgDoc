import { useAppStore } from "../store/appStore";

export default function StatusBar() {
  const { wordCount, charCount, pageCount, settings, updateSettings } = useAppStore();

  return (
    <div className="status-bar">
      <span>Page {pageCount}</span>
      <div className="status-divider" />
      <span>{wordCount} words</span>
      <div className="status-divider" />
      <span>{charCount} characters</span>
      <div className="status-divider" />
      <span>English (US)</span>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span>Zoom:</span>
        <input
          type="range"
          min={50}
          max={200}
          step={10}
          value={settings.zoom}
          onChange={(e) => updateSettings({ zoom: Number(e.target.value) })}
          style={{ width: 80, accentColor: "rgba(255,255,255,0.7)", cursor: "pointer" }}
        />
        <span>{settings.zoom}%</span>
      </div>
    </div>
  );
}
