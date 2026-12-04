import { useAppStore } from "../../store/appStore";

const PAGE_WIDTH_PX = 794;
const RULER_PADDING = 96; // matches A4 page padding
const CM_PER_INCH = 2.54;
const PX_PER_CM = 37.8; // 96dpi / 2.54

export default function Ruler() {
  const { settings } = useAppStore();

  // Total ruler width depends on scroll container
  const rulerWidth = PAGE_WIDTH_PX;
  const unit = "cm";
  const pxPerUnit = PX_PER_CM;
  const totalUnits = Math.ceil(rulerWidth / pxPerUnit);

  const marks: { pos: number; label?: string; major: boolean }[] = [];
  for (let i = 0; i <= totalUnits; i++) {
    const pos = i * pxPerUnit;
    if (pos > rulerWidth) break;
    marks.push({
      pos,
      label: i > 0 ? `${i}` : undefined,
      major: true,
    });
    // Half-cm marks
    const halfPos = pos + pxPerUnit / 2;
    if (halfPos < rulerWidth) {
      marks.push({ pos: halfPos, major: false });
    }
  }

  // Calculate margins in units
  const leftMarginPx = RULER_PADDING;
  const rightMarginPx = PAGE_WIDTH_PX - RULER_PADDING;

  return (
    <div
      className="ruler"
      style={{
        position: "relative",
        background: "var(--surface)",
        height: 20,
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        userSelect: "none",
      }}
    >
      {/* Gray margin area */}
      <div
        style={{
          position: "absolute",
          left: `calc(50% - ${rulerWidth / 2}px)`,
          top: 0, bottom: 0,
          width: leftMarginPx,
          background: "var(--bg)",
          opacity: 0.5,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `calc(50% - ${rulerWidth / 2}px + ${rightMarginPx}px)`,
          top: 0, bottom: 0,
          right: 0,
          background: "var(--bg)",
          opacity: 0.5,
        }}
      />

      {/* Ruler ticks */}
      <div
        style={{
          position: "relative",
          width: rulerWidth,
          height: 20,
          flexShrink: 0,
        }}
      >
        {marks.map((m, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.pos,
              bottom: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 1,
                height: m.major ? 8 : 4,
                background: "var(--text-muted)",
              }}
            />
            {m.major && m.label && (
              <span
                style={{
                  position: "absolute",
                  bottom: 9,
                  fontSize: 8,
                  color: "var(--text-muted)",
                  transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                }}
              >
                {m.label}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
