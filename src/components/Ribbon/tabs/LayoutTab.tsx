import { useAppStore } from "../../../store/appStore";

const MARGINS = [
  { label: "Normal", top: 96, right: 96, bottom: 96, left: 96 },
  { label: "Narrow", top: 48, right: 48, bottom: 48, left: 48 },
  { label: "Moderate", top: 72, right: 54, bottom: 72, left: 54 },
  { label: "Wide", top: 96, right: 192, bottom: 96, left: 192 },
  { label: "Mirrored", top: 96, right: 72, bottom: 96, left: 96 },
];

const PAGE_SIZES = [
  { label: "A4 (210 × 297 mm)", width: 794, height: 1123 },
  { label: "Letter (8.5 × 11 in)", width: 816, height: 1056 },
  { label: "Legal (8.5 × 14 in)", width: 816, height: 1344 },
  { label: "A3 (297 × 420 mm)", width: 1123, height: 1587 },
  { label: "A5 (148 × 210 mm)", width: 559, height: 794 },
];

export default function LayoutTab() {
  function applyMargin(m: typeof MARGINS[0]) {
    const page = document.querySelector(".a4-page") as HTMLElement;
    if (page) {
      page.style.padding = `${m.top}px ${m.right}px ${m.bottom}px ${m.left}px`;
    }
  }

  function applyPageSize(size: typeof PAGE_SIZES[0]) {
    const page = document.querySelector(".a4-page") as HTMLElement;
    if (page) {
      page.style.width = `${size.width}px`;
      page.style.minHeight = `${size.height}px`;
    }
  }

  function setOrientation(orientation: "portrait" | "landscape") {
    const page = document.querySelector(".a4-page") as HTMLElement;
    if (!page) return;
    if (orientation === "landscape") {
      page.style.width = "1123px";
      page.style.minHeight = "794px";
    } else {
      page.style.width = "794px";
      page.style.minHeight = "1123px";
    }
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column" }}>
          <select className="ri-select" onChange={(e) => applyMargin(MARGINS[Number(e.target.value)])} style={{ width: 110 }}>
            {MARGINS.map((m, i) => <option key={m.label} value={i}>{m.label}</option>)}
          </select>
        </div>
        <span className="ribbon-group-label">Margins</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 4 }}>
            <button className="rb-sm" onClick={() => setOrientation("portrait")} title="Portrait" style={{ padding: "3px 8px" }}>Portrait</button>
            <button className="rb-sm" onClick={() => setOrientation("landscape")} title="Landscape" style={{ padding: "3px 8px" }}>Landscape</button>
          </div>
        </div>
        <span className="ribbon-group-label">Orientation</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column" }}>
          <select className="ri-select" onChange={(e) => applyPageSize(PAGE_SIZES[Number(e.target.value)])} style={{ width: 170 }}>
            {PAGE_SIZES.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}
          </select>
        </div>
        <span className="ribbon-group-label">Size</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <label style={{ fontSize: 12, color: "var(--text-secondary)" }}>Columns:</label>
            <select className="ri-select" style={{ width: 70 }}
              onChange={(e) => {
                const page = document.querySelector(".tiptap-editor") as HTMLElement;
                if (page) page.style.columnCount = e.target.value;
              }}>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>
        </div>
        <span className="ribbon-group-label">Columns</span>
      </div>
    </>
  );
}
