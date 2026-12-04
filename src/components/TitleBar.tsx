import { useEffect, useState } from "react";
import { Minus, Square, X, Sun, Moon, Save, Undo, Redo, FileText } from "lucide-react";
import { useAppStore } from "../store/appStore";
import { minimizeWindow, maximizeWindow, closeWindow, isMaximized, tauriInvoke, isTauri } from "../lib/tauri";

export default function TitleBar() {
  const { theme, toggleTheme, documentTitle, isDirty, editor } = useAppStore();
  const [maxed, setMaxed] = useState(false);

  useEffect(() => {
    isMaximized().then(setMaxed);
  }, []);

  function handleMinimize() { minimizeWindow(); }
  function handleMaximize() {
    maximizeWindow().then(() => isMaximized().then(setMaxed));
  }
  function handleClose() { closeWindow(); }

  function handleSave() {
    const store = useAppStore.getState();
    if (store.editor && store.filePath) {
      import("../lib/tauri").then(({ saveFile }) => {
        const html = store.editor!.getHTML();
        saveFile(store.filePath!, html).then(() => store.setIsDirty(false));
      });
    } else {
      store.setShowFileBackstage(true);
    }
  }

  return (
    <div className="title-bar">
      {/* Logo + QAT */}
      <div className="title-bar-no-drag flex items-center gap-1 pl-3 pr-4">
        <FileText size={16} className="text-accent-DEFAULT" style={{ color: "var(--accent)" }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)", marginLeft: 4 }}>
          GrgDoc
        </span>
        <div className="flex items-center gap-0.5 ml-3">
          <button
            className="win-btn title-bar-no-drag"
            style={{ width: 28, height: 24 }}
            onClick={handleSave}
            title="Save"
          >
            <Save size={13} />
          </button>
          <button
            className="win-btn title-bar-no-drag"
            style={{ width: 28, height: 24 }}
            onClick={() => editor?.chain().focus().undo().run()}
            title="Undo"
          >
            <Undo size={13} />
          </button>
          <button
            className="win-btn title-bar-no-drag"
            style={{ width: 28, height: 24 }}
            onClick={() => editor?.chain().focus().redo().run()}
            title="Redo"
          >
            <Redo size={13} />
          </button>
        </div>
      </div>

      {/* Document title — drag starts window on mousedown */}
      <div
        className="flex-1 flex items-center justify-center"
        style={{ fontSize: 12, color: "var(--text-secondary)", cursor: "default" }}
        onMouseDown={(e) => {
          if (e.button === 0 && isTauri()) {
            tauriInvoke("start_dragging").catch(() => {});
          }
        }}
      >
        {isDirty && (
          <span style={{ color: "var(--accent)", marginRight: 4, fontSize: 14 }}>•</span>
        )}
        {documentTitle}
        {isDirty && " (unsaved)"}
      </div>

      {/* Right: theme toggle + window controls */}
      <div className="title-bar-no-drag flex items-center">
        <button
          className="win-btn"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
        </button>
        <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 2px" }} />
        <button className="win-btn" onClick={handleMinimize} title="Minimize">
          <Minus size={12} />
        </button>
        <button className="win-btn" onClick={handleMaximize} title={maxed ? "Restore" : "Maximize"}>
          <Square size={11} />
        </button>
        <button className="win-btn close" onClick={handleClose} title="Close">
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
