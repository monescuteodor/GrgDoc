import { useState, useRef, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ChevronDown, ChevronUp, Terminal, Trash2, Play } from "lucide-react";

interface TermLine { text: string; type: "input" | "output" | "error" | "info" }

interface Props {
  cwd: string;
  height: number;
  onResize: (h: number) => void;
  defaultCollapsed?: boolean;
}

export default function TerminalPane({ cwd, height, onResize, defaultCollapsed }: Props) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed ?? false);
  const [lines, setLines] = useState<TermLine[]>([{ text: `Terminal ready — cwd: ${cwd || "(none)"}`, type: "info" }]);
  const [cmd, setCmd] = useState("");
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [lines]);

  async function runCmd() {
    if (!cmd.trim() || running) return;
    const command = cmd.trim();
    setCmd("");
    setHistory((h) => [command, ...h.slice(0, 49)]);
    setHistIdx(-1);
    setLines((l) => [...l, { text: `> ${command}`, type: "input" }]);
    setRunning(true);
    try {
      const result = await invoke<{ stdout: string; stderr: string; exit_code: number }>("run_shell_command", {
        command,
        cwd: cwd || ".",
      });
      if (result.stdout.trim()) {
        result.stdout.trim().split("\n").forEach((line) =>
          setLines((l) => [...l, { text: line, type: "output" }])
        );
      }
      if (result.stderr.trim()) {
        result.stderr.trim().split("\n").forEach((line) =>
          setLines((l) => [...l, { text: line, type: "error" }])
        );
      }
      if (!result.stdout.trim() && !result.stderr.trim()) {
        setLines((l) => [...l, { text: `(exit code ${result.exit_code})`, type: "info" }]);
      }
    } catch (e) {
      setLines((l) => [...l, { text: `Error: ${e}`, type: "error" }]);
    } finally {
      setRunning(false);
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter") runCmd();
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(next);
      setCmd(history[next] ?? "");
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(histIdx - 1, -1);
      setHistIdx(next);
      setCmd(next === -1 ? "" : history[next] ?? "");
    }
  }

  function startResize(e: React.MouseEvent) {
    e.preventDefault();
    const startY = e.clientY;
    const startH = height;
    function onMove(ev: MouseEvent) { onResize(Math.max(80, startH - (ev.clientY - startY))); }
    function onUp() { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  const lineColor = (t: TermLine["type"]) => {
    if (t === "input") return "var(--accent)";
    if (t === "error") return "#ff6b6b";
    if (t === "info") return "var(--text-secondary)";
    return "#d4d4d4";
  };

  return (
    <div style={{ background: "#1e1e1e", borderTop: "1px solid var(--border)", flexShrink: 0, display: "flex", flexDirection: "column" }}>
      {/* Resize handle */}
      {!collapsed && (
        <div onMouseDown={startResize} style={{ height: 4, cursor: "row-resize", background: "transparent" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--accent)44")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        />
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 10px", borderBottom: collapsed ? "none" : "1px solid #333", cursor: "pointer" }}
        onClick={() => setCollapsed((c) => !c)}>
        <Terminal size={13} style={{ color: "var(--accent)" }} />
        <span style={{ fontSize: 11, color: "#aaa", flex: 1, fontFamily: "Consolas, monospace" }}>Terminal</span>
        {running && <Play size={11} style={{ color: "var(--accent)", animation: "spin 1s linear infinite" }} />}
        <button onClick={(e) => { e.stopPropagation(); setLines([{ text: `cwd: ${cwd || "(none)"}`, type: "info" }]); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#666", padding: 2 }}>
          <Trash2 size={11} />
        </button>
        {collapsed ? <ChevronUp size={13} style={{ color: "#666" }} /> : <ChevronDown size={13} style={{ color: "#666" }} />}
      </div>

      {!collapsed && (
        <>
          {/* Output */}
          <div style={{ height, overflowY: "auto", padding: "6px 10px", fontFamily: "Consolas, 'Courier New', monospace", fontSize: 12 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ color: lineColor(l.type), lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{l.text}</div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ display: "flex", alignItems: "center", padding: "4px 10px", borderTop: "1px solid #333", gap: 6 }}>
            <span style={{ color: "var(--accent)", fontFamily: "Consolas, monospace", fontSize: 12 }}>$</span>
            <input
              ref={inputRef}
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={handleKey}
              disabled={running}
              placeholder={running ? "Running…" : "Enter command…"}
              style={{
                flex: 1, background: "none", border: "none", outline: "none", color: "#d4d4d4",
                fontFamily: "Consolas, 'Courier New', monospace", fontSize: 12,
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
