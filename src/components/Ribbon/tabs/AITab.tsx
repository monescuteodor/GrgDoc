import { useState, useRef } from "react";
import {
  Send, Paperclip, Sparkles, Wand2, FileText, RefreshCw,
  MessageSquare, ChevronRight, Loader,
} from "lucide-react";
import { useAppStore } from "../../../store/appStore";
import { callAI, newMessageId } from "../../../lib/ai";

const QUICK_ACTIONS = [
  { label: "Improve", icon: <Wand2 size={12} />, prompt: "Improve the writing quality and clarity of the following text, keeping the same meaning:" },
  { label: "Expand", icon: <FileText size={12} />, prompt: "Expand and elaborate on the following text with more detail:" },
  { label: "Summarize", icon: <FileText size={12} />, prompt: "Summarize the following text concisely:" },
  { label: "Rewrite", icon: <RefreshCw size={12} />, prompt: "Rewrite the following text in a professional, formal tone:" },
];

export default function AITab() {
  const {
    editor, settings, isAILoading, setIsAILoading,
    setShowAIModal, quickAIInput, setQuickAIInput,
  } = useAppStore();
  const [aiInsertPreview, setAIInsertPreview] = useState("");
  const [showInsertBanner, setShowInsertBanner] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function runQuickAI(systemOverride?: string) {
    if (!quickAIInput.trim() || !editor) return;
    const apiKey = settings.aiProviderKeys?.[settings.aiProvider ?? "anthropic"] ?? "";
    if (!apiKey) {
      alert("Please add an API key in File > Settings for the selected provider.");
      return;
    }
    setIsAILoading(true);
    try {
      const docContent = editor.getText().slice(0, 4000);
      const selectedText = editor.state.selection.empty
        ? ""
        : editor.state.doc.textBetween(
            editor.state.selection.from,
            editor.state.selection.to
          );

      const system = systemOverride ??
        `You are an AI writing assistant integrated into a document editor called GrgDoc.
The user is editing a document. Here is the current document content (first 4000 chars):
---
${docContent}
---
${selectedText ? `The user has selected: "${selectedText}"\n` : ""}
Respond with the requested text only — no preamble, no markdown fencing unless the user asked for code.
If asked to write/insert content, provide just the content to insert.`;

      const result = await callAI(
        settings.aiProvider ?? "anthropic",
        apiKey,
        settings.aiModel,
        [{ id: newMessageId(), role: "user", content: quickAIInput, timestamp: new Date() }],
        system
      );

      setAIInsertPreview(result);
      setShowInsertBanner(true);
    } catch (err) {
      alert(`AI error: ${err}`);
    } finally {
      setIsAILoading(false);
    }
  }

  async function runQuickAction(prompt: string) {
    if (!editor) return;
    const selected = editor.state.selection.empty
      ? editor.getText().slice(0, 2000)
      : editor.state.doc.textBetween(
          editor.state.selection.from,
          editor.state.selection.to
        );
    setQuickAIInput(`${prompt}\n\n${selected}`);
  }

  function acceptInsert() {
    if (!editor || !aiInsertPreview) return;
    if (!editor.state.selection.empty) {
      editor.chain().focus().insertContentAt(
        { from: editor.state.selection.from, to: editor.state.selection.to },
        aiInsertPreview
      ).run();
    } else {
      editor.chain().focus().insertContent(aiInsertPreview).run();
    }
    setShowInsertBanner(false);
    setAIInsertPreview("");
    setQuickAIInput("");
  }

  function rejectInsert() {
    setShowInsertBanner(false);
    setAIInsertPreview("");
  }

  return (
    <>
      {/* Quick AI input */}
      <div className="ribbon-group" style={{ flex: 1 }}>
        <div className="ribbon-group-buttons" style={{ flexDirection: "column", gap: 4, alignItems: "flex-start" }}>
          <div className="quick-ai-bar" style={{ maxWidth: 500, width: "100%" }}>
            <button
              className="rb-sm"
              title="Attach file"
              onClick={() => fileInputRef.current?.click()}
              style={{ color: "var(--text-muted)" }}
            >
              <Paperclip size={13} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              style={{ display: "none" }}
              accept=".txt,.md,.html"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                setQuickAIInput(`[Attached: ${file.name}]\n\n${text.slice(0, 2000)}`);
              }}
            />
            <input
              className="quick-ai-input"
              placeholder="Ask AI to write, improve, or transform your document..."
              value={quickAIInput}
              onChange={(e) => setQuickAIInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); runQuickAI(); } }}
            />
            <button
              className="rb-sm"
              onClick={() => runQuickAI()}
              disabled={isAILoading || !quickAIInput.trim()}
              style={{ color: "var(--accent)" }}
              title="Send"
            >
              {isAILoading ? <Loader size={13} className="spinner" style={{ animation: "spin 0.7s linear infinite" }} /> : <Send size={13} />}
            </button>
          </div>

          {showInsertBanner && (
            <div className="ai-insert-banner" style={{ position: "relative" }}>
              <Sparkles size={13} />
              <span style={{ flex: 1, fontSize: 11, maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {aiInsertPreview.slice(0, 80)}…
              </span>
              <button
                className="btn-primary"
                style={{ padding: "2px 10px", fontSize: 11 }}
                onClick={acceptInsert}
              >
                Accept
              </button>
              <button
                className="btn-secondary"
                style={{ padding: "2px 10px", fontSize: 11 }}
                onClick={rejectInsert}
              >
                Reject
              </button>
            </div>
          )}
        </div>
        <span className="ribbon-group-label">Quick AI</span>
      </div>

      {/* Quick actions */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons" style={{ gap: 2 }}>
          {QUICK_ACTIONS.map((a) => (
            <button
              key={a.label}
              className="rb"
              style={{ minWidth: 54, height: 52 }}
              title={a.label}
              onClick={() => runQuickAction(a.prompt)}
            >
              {a.icon}
              <span style={{ fontSize: 10 }}>{a.label}</span>
            </button>
          ))}
        </div>
        <span className="ribbon-group-label">Quick Actions</span>
      </div>

      {/* Advanced */}
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button
            className="rb"
            style={{ minWidth: 80 }}
            onClick={() => setShowAIModal(true)}
          >
            <MessageSquare size={18} />
            <span style={{ fontSize: 10 }}>Advanced Mode</span>
          </button>
        </div>
        <span className="ribbon-group-label">AI Workspace</span>
      </div>
    </>
  );
}
