import { useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import {
  Folder, FolderOpen, File, FileCode, ChevronRight, ChevronDown,
  Plus, FolderPlus, Trash2, RefreshCw, X,
} from "lucide-react";

interface FEntry { name: string; path: string; isDir: boolean; children?: FEntry[]; open?: boolean }

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  const codeExts = ["js","ts","tsx","jsx","py","html","css","json","md","rs","go","java","cpp","c","sh","bat"];
  if (codeExts.includes(ext ?? "")) return <FileCode size={13} style={{ color: "var(--accent)", flexShrink: 0 }} />;
  return <File size={13} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />;
}

interface Props {
  rootPath: string | null;
  onSelectFile: (path: string, name: string) => void;
  activeFile: string | null;
  onChangeRoot: (path: string) => void;
  onClose: () => void;
  width: number;
  onResize: (delta: number) => void;
}

export default function FileTree({ rootPath, onSelectFile, activeFile, onChangeRoot, onClose, width, onResize }: Props) {
  const [tree, setTree] = useState<FEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState<{ parentPath: string; type: "file" | "dir" } | null>(null);
  const [newName, setNewName] = useState("");

  async function loadDir(path: string): Promise<FEntry[]> {
    try {
      const entries = await invoke<FEntry[]>("list_dir", { path });
      return entries;
    } catch { return []; }
  }

  async function openFolder() {
    const selected = await open({ directory: true, multiple: false });
    if (selected && typeof selected === "string") {
      onChangeRoot(selected);
      setLoading(true);
      const entries = await loadDir(selected);
      setTree(entries);
      setLoading(false);
    }
  }

  async function refresh() {
    if (!rootPath) return;
    setLoading(true);
    const entries = await loadDir(rootPath);
    setTree(entries);
    setLoading(false);
  }

  async function toggleDir(entry: FEntry, idx: number[]) {
    if (!entry.isDir) return;
    const newTree = JSON.parse(JSON.stringify(tree)) as FEntry[];
    const node = getNode(newTree, idx);
    if (!node) return;
    if (node.open) {
      node.open = false;
    } else {
      node.children = await loadDir(node.path);
      node.open = true;
    }
    setTree(newTree);
  }

  function getNode(arr: FEntry[], idx: number[]): FEntry | null {
    let cur: FEntry | undefined = arr[idx[0]];
    for (let i = 1; i < idx.length; i++) {
      cur = cur?.children?.[idx[i]];
    }
    return cur ?? null;
  }

  async function confirmCreate() {
    if (!creating || !newName.trim()) { setCreating(null); setNewName(""); return; }
    const fullPath = creating.parentPath + "\\" + newName.trim();
    try {
      if (creating.type === "dir") {
        await invoke("save_file", { path: fullPath + "\\.gitkeep", content: "" });
      } else {
        await invoke("save_file", { path: fullPath, content: "" });
        onSelectFile(fullPath, newName.trim());
      }
      await refresh();
    } catch (e) { alert("Error: " + e); }
    setCreating(null); setNewName("");
  }

  async function deleteEntry(path: string) {
    if (!confirm(`Delete "${path.split("\\").pop()}"?`)) return;
    try {
      await invoke("run_shell_command", { command: `del /f /q "${path}" 2>nul || rd /s /q "${path}"`, cwd: rootPath ?? "." });
      await refresh();
    } catch (e) { alert("Error: " + e); }
  }

  function renderEntries(entries: FEntry[], depth: number, idxPath: number[]): JSX.Element[] {
    return entries.flatMap((entry, i) => {
      const myIdx = [...idxPath, i];
      const isActive = activeFile === entry.path;
      const rows: JSX.Element[] = [
        <div
          key={entry.path}
          className="ft-row"
          style={{
            display: "flex", alignItems: "center", gap: 4,
            paddingLeft: 8 + depth * 14, paddingRight: 4,
            height: 24, cursor: "pointer", borderRadius: 4,
            background: isActive ? "var(--accent)22" : undefined,
            color: isActive ? "var(--accent)" : "var(--text)",
          }}
          onClick={() => entry.isDir ? toggleDir(entry, myIdx) : onSelectFile(entry.path, entry.name)}
        >
          {entry.isDir
            ? (entry.open
              ? <><ChevronDown size={12} style={{ flexShrink: 0 }} /><FolderOpen size={13} style={{ color: "#e8b84b", flexShrink: 0 }} /></>
              : <><ChevronRight size={12} style={{ flexShrink: 0 }} /><Folder size={13} style={{ color: "#e8b84b", flexShrink: 0 }} /></>)
            : <>{fileIcon(entry.name)}</>
          }
          <span style={{ fontSize: 12, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.name}</span>
          {entry.isDir && (
            <div style={{ display: "flex", gap: 2, opacity: 0 }} className="ft-actions">
              <button onClick={(e) => { e.stopPropagation(); setCreating({ parentPath: entry.path, type: "file" }); setNewName(""); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 2, borderRadius: 3 }}>
                <Plus size={11} />
              </button>
              <button onClick={(e) => { e.stopPropagation(); setCreating({ parentPath: entry.path, type: "dir" }); setNewName(""); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 2, borderRadius: 3 }}>
                <FolderPlus size={11} />
              </button>
              <button onClick={(e) => { e.stopPropagation(); deleteEntry(entry.path); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#e05252", padding: 2, borderRadius: 3 }}>
                <Trash2 size={11} />
              </button>
            </div>
          )}
        </div>,
      ];
      if (entry.isDir && entry.open && entry.children) {
        rows.push(...renderEntries(entry.children, depth + 1, myIdx));
      }
      return rows;
    });
  }

  // Drag resize handle
  function startResize(e: React.MouseEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;
    function onMove(ev: MouseEvent) { onResize(startW + ev.clientX - startX); }
    function onUp() { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  return (
    <div style={{ width, minWidth: 160, maxWidth: 500, display: "flex", flexDirection: "column", background: "var(--surface)", borderRight: "1px solid var(--border)", position: "relative", flexShrink: 0 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 8px", borderBottom: "1px solid var(--border)", gap: 4 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 0.5 }}>
          {rootPath ? rootPath.split("\\").pop() : "Explorer"}
        </span>
        <div style={{ display: "flex", gap: 2 }}>
          {rootPath && (
            <>
              <button title="New File" onClick={() => { setCreating({ parentPath: rootPath, type: "file" }); setNewName(""); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 3, borderRadius: 3 }}>
                <Plus size={13} />
              </button>
              <button title="New Folder" onClick={() => { setCreating({ parentPath: rootPath, type: "dir" }); setNewName(""); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 3, borderRadius: 3 }}>
                <FolderPlus size={13} />
              </button>
              <button title="Refresh" onClick={refresh}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 3, borderRadius: 3 }}>
                <RefreshCw size={13} />
              </button>
            </>
          )}
          <button title="Open Folder" onClick={openFolder}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)", padding: 3, borderRadius: 3 }}>
            <FolderOpen size={13} />
          </button>
          <button title="Close Explorer" onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 3, borderRadius: 3 }}>
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Tree */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", paddingTop: 4 }}>
        {!rootPath && (
          <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-secondary)", fontSize: 12 }}>
            <FolderOpen size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
            <div>Open a folder to start</div>
            <button onClick={openFolder} style={{ marginTop: 8, padding: "4px 12px", background: "var(--accent)", border: "none", borderRadius: 4, color: "#fff", cursor: "pointer", fontSize: 12 }}>
              Open Folder
            </button>
          </div>
        )}
        {loading && <div style={{ padding: 12, fontSize: 12, color: "var(--text-secondary)" }}>Loading…</div>}
        {!loading && renderEntries(tree, 0, [])}

        {/* New file/dir input */}
        {creating && (
          <div style={{ padding: "4px 8px", display: "flex", gap: 4, alignItems: "center" }}>
            <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") confirmCreate(); if (e.key === "Escape") { setCreating(null); setNewName(""); } }}
              placeholder={creating.type === "file" ? "filename.ext" : "folder name"}
              style={{ flex: 1, fontSize: 12, padding: "2px 6px", background: "var(--surface)", border: "1px solid var(--accent)", borderRadius: 4, color: "var(--text)", outline: "none" }}
            />
            <button onClick={confirmCreate} style={{ background: "var(--accent)", border: "none", borderRadius: 3, color: "#fff", cursor: "pointer", padding: "2px 6px", fontSize: 11 }}>OK</button>
          </div>
        )}
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={startResize}
        style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 4, cursor: "col-resize", zIndex: 10, background: "transparent" }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--accent)44")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      />

      <style>{`.ft-row:hover .ft-actions { opacity: 1 !important; } .ft-row:hover { background: var(--surface-hover) !important; }`}</style>
    </div>
  );
}
