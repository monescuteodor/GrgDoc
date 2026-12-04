import { useAppStore } from "../../../store/appStore";

export default function ViewTab() {
  const { settings, updateSettings } = useAppStore();

  function setZoom(z: number) {
    updateSettings({ zoom: z });
    const page = document.querySelector(".a4-page") as HTMLElement;
    if (page) page.style.transform = `scale(${z / 100})`;
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column", gap: 3 }}>
          <div style={{ display: "flex", gap: 4 }}>
            <button className="rb-sm" style={{ padding: "3px 10px" }} onClick={() => setZoom(100)}>100%</button>
            <button className="rb-sm" style={{ padding: "3px 10px" }} onClick={() => setZoom(75)}>75%</button>
            <button className="rb-sm" style={{ padding: "3px 10px" }} onClick={() => setZoom(125)}>125%</button>
            <button className="rb-sm" style={{ padding: "3px 10px" }} onClick={() => setZoom(150)}>150%</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="range"
              min={50}
              max={200}
              step={10}
              value={settings.zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              style={{ width: 100, accentColor: "var(--accent)" }}
            />
            <span style={{ fontSize: 12, color: "var(--text-secondary)", minWidth: 36 }}>{settings.zoom}%</span>
          </div>
        </div>
        <span className="ribbon-group-label">Zoom</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column", gap: 3 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer", color: "var(--text-secondary)" }}>
            <input
              type="checkbox"
              checked={settings.showRuler}
              onChange={(e) => updateSettings({ showRuler: e.target.checked })}
              style={{ accentColor: "var(--accent)" }}
            />
            Ruler
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer", color: "var(--text-secondary)" }}>
            <input
              type="checkbox"
              defaultChecked
              style={{ accentColor: "var(--accent)" }}
            />
            Gridlines
          </label>
        </div>
        <span className="ribbon-group-label">Show</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button
            className="rb-sm"
            style={{ padding: "3px 10px" }}
            onClick={() => {
              const el = document.getElementById("canvas-scroll");
              if (el?.requestFullscreen) el.requestFullscreen();
            }}
          >
            Full Screen
          </button>
        </div>
        <span className="ribbon-group-label">Views</span>
      </div>
    </>
  );
}
