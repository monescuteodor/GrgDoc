import { useState } from "react";
import {
  X, FilePlus, FolderOpen, Save, SaveAll, Printer,
  Download, Settings, ChevronRight
} from "lucide-react";
import { useAppStore } from "../store/appStore";
import { openFileDialog, saveFileDialog, saveFile, readFile, exportWithPandoc } from "../lib/tauri";
import { EXPORT_FORMATS } from "../types";

type Section = "new" | "open" | "save" | "export" | "print" | "settings";

export default function FileBackstage() {
  const {
    setShowFileBackstage, editor, documentTitle, setDocumentTitle,
    filePath, setFilePath, setIsDirty, setShowSettingsModal,
  } = useAppStore();
  const [section, setSection] = useState<Section>("new");
  const [exportStatus, setExportStatus] = useState<string>("");

  function close() { setShowFileBackstage(false); }

  async function handleNew() {
    if (!editor) return;
    if (useAppStore.getState().isDirty) {
      if (!confirm("You have unsaved changes. Continue?")) return;
    }
    editor.commands.clearContent();
    setDocumentTitle("Document1");
    setFilePath(null);
    setIsDirty(false);
    close();
  }

  async function handleOpen() {
    const path = await openFileDialog([
      { name: "Documents", extensions: ["html", "htm", "txt"] },
      { name: "All Files", extensions: ["*"] },
    ]);
    if (!path) return;
    try {
      const content = await readFile(path);
      editor?.commands.setContent(content);
      const name = path.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, "") ?? "Document";
      setDocumentTitle(name);
      setFilePath(path);
      setIsDirty(false);
      close();
    } catch (e) {
      alert(`Failed to open file: ${e}`);
    }
  }

  async function handleSave() {
    if (!editor) return;
    if (filePath) {
      await saveFile(filePath, editor.getHTML());
      setIsDirty(false);
      close();
    } else {
      await handleSaveAs();
    }
  }

  async function handleSaveAs() {
    if (!editor) return;
    const path = await saveFileDialog(`${documentTitle}.html`, [
      { name: "HTML Document", extensions: ["html"] },
      { name: "Plain Text", extensions: ["txt"] },
    ]);
    if (!path) return;
    const content = path.endsWith(".txt")
      ? editor.getText()
      : editor.getHTML();
    await saveFile(path, content);
    const name = path.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, "") ?? documentTitle;
    setDocumentTitle(name);
    setFilePath(path);
    setIsDirty(false);
    close();
  }

  async function handleExport(fmt: typeof EXPORT_FORMATS[0]) {
    if (!editor) return;
    if (fmt.ext === "txt") {
      const path = await saveFileDialog(`${documentTitle}.txt`, [
        { name: "Plain Text", extensions: ["txt"] },
      ]);
      if (!path) return;
      await saveFile(path, editor.getText());
      setExportStatus(`Exported as ${fmt.label}`);
      return;
    }
    if (fmt.ext === "html" || fmt.ext === "htm") {
      const path = await saveFileDialog(`${documentTitle}.html`, [
        { name: "Web Page", extensions: ["html", "htm"] },
      ]);
      if (!path) return;
      const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${documentTitle}</title></head><body>${editor.getHTML()}</body></html>`;
      await saveFile(path, html);
      setExportStatus(`Exported as ${fmt.label}`);
      return;
    }
    // Pandoc-based export
    if (fmt.pandocFormat) {
      const path = await saveFileDialog(`${documentTitle}.${fmt.ext}`, [
        { name: fmt.label, extensions: [fmt.ext] },
      ]);
      if (!path) return;
      setExportStatus("Exporting...");
      try {
        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${documentTitle}</title></head><body>${editor.getHTML()}</body></html>`;
        await exportWithPandoc(html, path, fmt.pandocFormat);
        setExportStatus(`Exported as ${fmt.label}`);
      } catch (e) {
        setExportStatus(`Export failed: ${e}`);
      }
      return;
    }
    setExportStatus(`Format ${fmt.ext} not yet supported`);
  }

  function handlePrint() {
    close();
    setTimeout(() => window.print(), 100);
  }

  const NAV: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: "new", label: "New", icon: <FilePlus size={16} /> },
    { id: "open", label: "Open", icon: <FolderOpen size={16} /> },
    { id: "save", label: "Save", icon: <Save size={16} /> },
    { id: "export", label: "Export", icon: <Download size={16} /> },
    { id: "print", label: "Print", icon: <Printer size={16} /> },
    { id: "settings", label: "Settings", icon: <Settings size={16} /> },
  ];

  return (
    <div className="backstage">
      <button className="backstage-close" onClick={close}>
        <X size={18} />
      </button>
      <nav className="backstage-nav">
        <div style={{ padding: "0 20px 20px", color: "#fff", fontSize: 20, fontWeight: 700 }}>
          File
        </div>
        {NAV.map((item) => (
          <button
            key={item.id}
            className={`backstage-nav-item ${section === item.id ? "active" : ""}`}
            onClick={() => {
              if (item.id === "print") { handlePrint(); return; }
              if (item.id === "settings") {
                close();
                setShowSettingsModal(true);
                return;
              }
              setSection(item.id);
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="backstage-content">
        {section === "new" && (
          <div>
            <div className="backstage-title">New Document</div>
            <div
              className="export-card"
              style={{ maxWidth: 280, cursor: "pointer" }}
              onClick={handleNew}
            >
              <FilePlus size={28} style={{ color: "var(--accent)", flexShrink: 0 }} />
              <div>
                <div className="export-card-label">Blank Document</div>
                <div className="export-card-desc">Start with an empty document</div>
              </div>
            </div>
          </div>
        )}

        {section === "open" && (
          <div>
            <div className="backstage-title">Open</div>
            <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={handleOpen}>
              <FolderOpen size={16} />
              Browse Files
            </button>
            <p style={{ marginTop: 16, fontSize: 13, color: "var(--text-secondary)" }}>
              Supported: HTML, HTM, TXT files
            </p>
          </div>
        )}

        {section === "save" && (
          <div>
            <div className="backstage-title">Save</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 320 }}>
              <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={handleSave}>
                <Save size={16} />
                Save{filePath ? "" : " As"}
              </button>
              <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={handleSaveAs}>
                <SaveAll size={16} />
                Save As...
              </button>
            </div>
          </div>
        )}

        {section === "export" && (
          <div>
            <div className="backstage-title">Export</div>
            {exportStatus && (
              <div style={{
                padding: "8px 14px", borderRadius: 8,
                background: "var(--accent-subtle)", color: "var(--accent)",
                fontSize: 13, marginBottom: 16, border: "1px solid var(--accent-subtle-border)"
              }}>
                {exportStatus}
              </div>
            )}
            <div className="export-grid">
              {EXPORT_FORMATS.map((fmt) => (
                <div
                  key={fmt.ext}
                  className="export-card"
                  onClick={() => handleExport(fmt)}
                >
                  <span className="export-card-ext">{fmt.description}</span>
                  <div>
                    <div className="export-card-label">{fmt.label}</div>
                  </div>
                  <ChevronRight size={14} style={{ color: "var(--text-muted)", marginLeft: "auto", flexShrink: 0 }} />
                </div>
              ))}
            </div>
            <p style={{ marginTop: 12, fontSize: 11, color: "var(--text-muted)" }}>
              Formats marked with * require Pandoc to be installed (pandoc.org).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
