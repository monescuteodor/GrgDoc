import { useState } from "react";
import { ScanLine, ChevronDown, ChevronUp, Loader, Eye, EyeOff } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import { analyzeText } from "../../lib/aiDetection";

function Bar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="detection-bar">
      <div className="detection-bar-label">
        <span>{label}</span>
        <span style={{ fontWeight: 600, color }}>{value}%</span>
      </div>
      <div className="detection-bar-track">
        <div
          className="detection-bar-fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

export default function AIDetectionWidget() {
  const {
    editor, aiDetectionResult, setAIDetectionResult,
    aiDetectionLoading, setAIDetectionLoading,
    showDetectionHighlights, setShowDetectionHighlights,
  } = useAppStore();
  const [expanded, setExpanded] = useState(true);
  const [scanMode, setScanMode] = useState<"selection" | "all">("all");

  async function runScan() {
    if (!editor) return;
    setAIDetectionLoading(true);

    let text = "";
    if (scanMode === "selection" && !editor.state.selection.empty) {
      text = editor.state.doc.textBetween(
        editor.state.selection.from,
        editor.state.selection.to
      );
    } else {
      text = editor.getText();
    }

    // Small delay to show loading state
    await new Promise((r) => setTimeout(r, 400));

    const result = analyzeText(text);
    setAIDetectionResult(result);
    setAIDetectionLoading(false);
  }

  function toggleHighlights() {
    if (!editor || !aiDetectionResult) return;
    setShowDetectionHighlights(!showDetectionHighlights);

    if (showDetectionHighlights) {
      // Remove highlights - re-render without marks
      // This is a simplified implementation
      const container = document.querySelector(".tiptap-editor");
      if (container) {
        container.querySelectorAll(".ai-highlight, .mixed-highlight").forEach((el) => {
          const parent = el.parentNode;
          if (parent) {
            parent.replaceChild(document.createTextNode(el.textContent ?? ""), el);
          }
        });
      }
    } else {
      // Add visual highlights to matching sentences
      if (!aiDetectionResult) return;
      const aiSentences = aiDetectionResult.sentences.filter((s) => s.score === "ai");
      const mixedSentences = aiDetectionResult.sentences.filter((s) => s.score === "mixed");

      // Simple approach: show which sentences are AI in the sidebar
      // Full DOM manipulation would require more complex implementation
    }
  }

  const result = aiDetectionResult;

  return (
    <div
      className="ai-widget"
      style={{
        position: "sticky",
        top: 16,
        marginRight: 12,
        marginTop: 16,
        alignSelf: "flex-start",
        flexShrink: 0,
      }}
    >
      {/* Header */}
      <div
        className="ai-widget-header"
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <ScanLine size={14} />
          <span>AI Detection</span>
        </div>
        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </div>

      {expanded && (
        <div className="ai-widget-body">
          {/* Scan controls */}
          <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
            <button
              className={`rb-sm ${scanMode === "all" ? "active" : ""}`}
              style={{ padding: "3px 8px", fontSize: 11 }}
              onClick={() => setScanMode("all")}
            >
              Full Doc
            </button>
            <button
              className={`rb-sm ${scanMode === "selection" ? "active" : ""}`}
              style={{ padding: "3px 8px", fontSize: 11 }}
              onClick={() => setScanMode("selection")}
            >
              Selection
            </button>
          </div>

          <button
            className="btn-primary"
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 10 }}
            onClick={runScan}
            disabled={aiDetectionLoading}
          >
            {aiDetectionLoading ? (
              <>
                <div className="spinner" />
                Analyzing...
              </>
            ) : (
              <>
                <ScanLine size={13} />
                Scan Text
              </>
            )}
          </button>

          {result && result.analyzed && (
            <>
              <Bar label="AI-Generated" value={result.aiGenerated} color="#E85050" />
              <Bar label="Human-Written" value={result.humanWritten} color="#3ECF8E" />
              <Bar label="Mixed / Edited" value={result.mixed} color="#E8A039" />

              {/* Summary badge */}
              <div
                style={{
                  marginTop: 10,
                  padding: "5px 10px",
                  borderRadius: 6,
                  fontSize: 11,
                  textAlign: "center",
                  fontWeight: 600,
                  background:
                    result.aiGenerated > 60
                      ? "rgba(232,80,80,0.15)"
                      : result.aiGenerated > 30
                      ? "rgba(232,160,57,0.15)"
                      : "rgba(62,207,142,0.15)",
                  color:
                    result.aiGenerated > 60
                      ? "#E85050"
                      : result.aiGenerated > 30
                      ? "#E8A039"
                      : "#3ECF8E",
                  border: `1px solid ${
                    result.aiGenerated > 60
                      ? "rgba(232,80,80,0.3)"
                      : result.aiGenerated > 30
                      ? "rgba(232,160,57,0.3)"
                      : "rgba(62,207,142,0.3)"
                  }`,
                }}
              >
                {result.aiGenerated > 60
                  ? "Likely AI-Generated"
                  : result.aiGenerated > 30
                  ? "Possibly AI-Assisted"
                  : "Likely Human-Written"}
              </div>

              {/* Sentence analysis */}
              {result.sentences.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: "var(--text-muted)",
                      marginBottom: 4,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>Sentences analyzed: {result.sentences.length}</span>
                    <button
                      className="rb-sm"
                      style={{ padding: 2 }}
                      onClick={toggleHighlights}
                      title="Toggle highlights"
                    >
                      {showDetectionHighlights ? <EyeOff size={11} /> : <Eye size={11} />}
                    </button>
                  </div>
                  <div
                    style={{
                      maxHeight: 120,
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: 3,
                    }}
                  >
                    {result.sentences.slice(0, 8).map((s, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: 10,
                          padding: "2px 5px",
                          borderRadius: 3,
                          borderLeft: `3px solid ${
                            s.score === "ai"
                              ? "#E85050"
                              : s.score === "mixed"
                              ? "#E8A039"
                              : "#3ECF8E"
                          }`,
                          background: "var(--surface)",
                          color: "var(--text-secondary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={s.text}
                      >
                        {s.text.slice(0, 50)}...
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {!result && (
            <div style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center", padding: "8px 0" }}>
              Click "Scan Text" to analyze your document for AI-generated content.
            </div>
          )}

          <div style={{ marginTop: 8, fontSize: 10, color: "var(--text-muted)", lineHeight: 1.4 }}>
            Analysis uses heuristic pattern detection. Results are indicative, not definitive.
          </div>
        </div>
      )}
    </div>
  );
}
