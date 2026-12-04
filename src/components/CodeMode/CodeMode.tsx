import { useState, useCallback, Suspense, lazy } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Eye, EyeOff, Play, Save, X } from "lucide-react";
import FileTree from "./FileTree";
import AIChatPane from "./AIChatPane";
import TerminalPane from "./TerminalPane";

const MonacoEditor = lazy(() => import("@monaco-editor/react"));

function getLanguage(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript",
    py: "python", html: "html", css: "css", scss: "css",
    json: "json", md: "markdown", rs: "rust", go: "go",
    java: "java", cpp: "cpp", c: "c", sh: "shell", bat: "bat",
    xml: "xml", yaml: "yaml", yml: "yaml", sql: "sql",
  };
  return map[ext] ?? "plaintext";
}

interface OpenFile { path: string; name: string; content: string; modified: boolean }

export default function CodeMode() {
  const [rootPath, setRootPath] = useState<string | null>(null);
  const [openFiles, setOpenFiles] = useState<OpenFile[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [showFileTree, setShowFileTree] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [fileTreeWidth, setFileTreeWidth] = useState(240);
  const [chatWidth, setChatWidth] = useState(320);
  const [terminalHeight, setTerminalHeight] = useState(160);
  const [fileTreeRefreshKey, setFileTreeRefreshKey] = useState(0);

  const currentFile = openFiles.find((f) => f.path === activeFile) ?? null;

  async function openFile(path: string, name: string) {
    // Already open?
    if (openFiles.some((f) => f.path === path)) {
      setActiveFile(path);
      return;
    }
    try {
      const content = await invoke<string>("read_file", { path });
      setOpenFiles((prev) => [...prev, { path, name, content, modified: false }]);
      setActiveFile(path);
    } catch (e) { alert("Cannot open file: " + e); }
  }

  function closeTab(path: string) {
    const idx = openFiles.findIndex((f) => f.path === path);
    const next = openFiles.filter((f) => f.path !== path);
    setOpenFiles(next);
    if (activeFile === path) {
      setActiveFile(next[Math.max(0, idx - 1)]?.path ?? null);
    }
  }

  function onCodeChange(value: string | undefined) {
    if (!activeFile || value === undefined) return;
    setOpenFiles((prev) => prev.map((f) => f.path === activeFile ? { ...f, content: value, modified: true } : f));
  }

  async function saveFile() {
    if (!currentFile) return;
    try {
      await invoke("save_file", { path: currentFile.path, content: currentFile.content });
      setOpenFiles((prev) => prev.map((f) => f.path === activeFile ? { ...f, modified: false } : f));
    } catch (e) { alert("Save error: " + e); }
  }

  function insertCode(code: string) {
    if (!activeFile) return;
    setOpenFiles((prev) => prev.map((f) =>
      f.path === activeFile ? { ...f, content: f.content + "\n" + code, modified: true } : f
    ));
  }

  async function replaceFile(code: string) {
    if (!activeFile) return;
    setOpenFiles((prev) => prev.map((f) =>
      f.path === activeFile ? { ...f, content: code, modified: false } : f
    ));
    try {
      await invoke("save_file", { path: activeFile, content: code });
    } catch (e) { console.error("Auto-save failed:", e); }
  }

  function handleFileCreated(path: string, content: string) {
    const name = path.split(/[/\\]/).filter(Boolean).pop() ?? path;
    setOpenFiles((prev) => {
      if (prev.some((f) => f.path === path)) {
        return prev.map((f) => f.path === path ? { ...f, content, modified: false } : f);
      }
      return [...prev, { path, name, content, modified: false }];
    });
    setActiveFile(path);
    setFileTreeRefreshKey((k) => k + 1);
  }

  async function runFile() {
    if (!currentFile) return;
    // Save first
    await saveFile();
    const ext = currentFile.name.split(".").pop()?.toLowerCase();
    let cmd = "";
    if (ext === "py") cmd = `python "${currentFile.path}"`;
    else if (ext === "js" || ext === "ts") cmd = `node "${currentFile.path}"`;
    else if (ext === "html") cmd = `start "" "${currentFile.path}"`;
    else if (ext === "bat" || ext === "cmd") cmd = `"${currentFile.path}"`;
    else { alert("Run not supported for ." + ext); return; }

    // The TerminalPane will show output; just trigger via terminal
    // For now, run and show result in alert (terminal handles it via its own input)
    try {
      const result = await invoke<{ stdout: string; stderr: string; exit_code: number }>("run_shell_command", {
        command: cmd,
        cwd: rootPath ?? ".",
      });
      const out = [result.stdout, result.stderr].filter(Boolean).join("\n") || `Exit: ${result.exit_code}`;
      alert(out.slice(0, 2000));
    } catch (e) { alert("Run error: " + e); }
  }

  const isHtml = currentFile?.name.endsWith(".html");

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, background: "#1e1e1e", overflow: "hidden" }}>
      {/* Editor area */}
      <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
        {/* File tree */}
        {showFileTree && (
          <FileTree
            key={fileTreeRefreshKey}
            rootPath={rootPath}
            onSelectFile={openFile}
            activeFile={activeFile}
            onChangeRoot={setRootPath}
            onClose={() => setShowFileTree(false)}
            width={fileTreeWidth}
            onResize={setFileTreeWidth}
          />
        )}

        {/* Center: Tabs + Editor + Preview */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
          {/* Toolbar */}
          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 8px", background: "#252526", borderBottom: "1px solid #333", flexShrink: 0 }}>
            {!showFileTree && (
              <button onClick={() => setShowFileTree(true)} title="Show Explorer"
                style={{ background: "none", border: "none", cursor: "pointer", color: "#888", padding: 4, borderRadius: 3, fontSize: 11 }}>
                ☰
              </button>
            )}
            <div style={{ flex: 1 }} />
            {isHtml && (
              <button onClick={() => setShowPreview((p) => !p)} title={showPreview ? "Hide Preview" : "HTML Preview"}
                style={{ background: "none", border: "1px solid #555", cursor: "pointer", color: showPreview ? "var(--accent)" : "#888", padding: "3px 8px", borderRadius: 3, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                {showPreview ? <EyeOff size={12} /> : <Eye size={12} />} Preview
              </button>
            )}
            {currentFile && (
              <>
                <button onClick={saveFile} title="Save (Ctrl+S)"
                  style={{ background: "none", border: "1px solid #555", cursor: "pointer", color: "#888", padding: "3px 8px", borderRadius: 3, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                  <Save size={12} /> Save
                </button>
                <button onClick={runFile} title="Run File"
                  style={{ background: "var(--accent)", border: "none", cursor: "pointer", color: "#fff", padding: "3px 10px", borderRadius: 3, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                  <Play size={12} /> Run
                </button>
              </>
            )}
            {!showChat && (
              <button onClick={() => setShowChat(true)} title="Show AI Chat"
                style={{ background: "none", border: "1px solid #555", cursor: "pointer", color: "var(--accent)", padding: "3px 8px", borderRadius: 3, fontSize: 11 }}>
                AI Chat
              </button>
            )}
          </div>

          {/* File tabs */}
          {openFiles.length > 0 && (
            <div style={{ display: "flex", background: "#252526", overflowX: "auto", flexShrink: 0, borderBottom: "1px solid #333" }}>
              {openFiles.map((f) => (
                <div key={f.path} onClick={() => setActiveFile(f.path)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "5px 12px",
                    cursor: "pointer", fontSize: 12, flexShrink: 0,
                    background: f.path === activeFile ? "#1e1e1e" : "#252526",
                    color: f.path === activeFile ? "#fff" : "#888",
                    borderRight: "1px solid #333",
                    borderTop: f.path === activeFile ? "2px solid var(--accent)" : "2px solid transparent",
                  }}>
                  {f.modified && <span style={{ color: "var(--accent)", fontSize: 10 }}>●</span>}
                  {f.name}
                  <button onClick={(e) => { e.stopPropagation(); closeTab(f.path); }}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#666", padding: 1, borderRadius: 2, lineHeight: 1 }}>
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Editor + Preview split */}
          <div style={{ flex: 1, display: "flex", minHeight: 0, overflow: "hidden" }}>
            {/* Editor */}
            <div style={{ flex: showPreview ? "0 0 50%" : 1, minWidth: 0, overflow: "hidden" }}>
              {currentFile ? (
                <Suspense fallback={<div style={{ padding: 20, color: "#888", fontSize: 13 }}>Loading editor…</div>}>
                  <MonacoEditor
                    height="100%"
                    language={getLanguage(currentFile.name)}
                    value={currentFile.content}
                    onChange={onCodeChange}
                    theme="vs-dark"
                    options={{
                      fontSize: 13,
                      minimap: { enabled: true },
                      lineNumbers: "on",
                      wordWrap: "on",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      renderLineHighlight: "all",
                      smoothScrolling: true,
                    }}
                    onMount={(editor, monaco) => {
                      // Ctrl+S to save
                      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
                        saveFile();
                      });
                    }}
                  />
                </Suspense>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#555", gap: 8 }}>
                  <img src="/logo.webp" style={{ width: 64, opacity: 0.3 }} alt="" />
                  <div style={{ fontSize: 14 }}>Open a file to start editing</div>
                  <div style={{ fontSize: 12 }}>Use the Explorer panel on the left</div>
                </div>
              )}
            </div>

            {/* HTML Preview */}
            {showPreview && currentFile && isHtml && (
              <div style={{ flex: "0 0 50%", borderLeft: "1px solid #333", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "4px 10px", background: "#252526", fontSize: 11, color: "#888", borderBottom: "1px solid #333" }}>Preview</div>
                <iframe
                  srcDoc={currentFile.content}
                  style={{ flex: 1, border: "none", background: "#fff" }}
                  sandbox="allow-scripts allow-same-origin"
                  title="HTML Preview"
                />
              </div>
            )}
          </div>

          {/* Terminal */}
          <TerminalPane
            cwd={rootPath ?? ""}
            height={terminalHeight}
            onResize={setTerminalHeight}
            defaultCollapsed={false}
          />
        </div>

        {/* AI Chat */}
        {showChat && (
          <AIChatPane
            currentFile={currentFile?.path ?? null}
            currentCode={currentFile?.content ?? ""}
            workingFolder={rootPath}
            onInsertCode={insertCode}
            onReplaceFile={replaceFile}
            onFileCreated={handleFileCreated}
            onClose={() => setShowChat(false)}
            width={chatWidth}
            onResize={setChatWidth}
          />
        )}
      </div>
    </div>
  );
}
