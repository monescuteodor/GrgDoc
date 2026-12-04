import { useState, useRef, useEffect } from "react";
import {
  X, Send, Trash2, Copy, Download, Paperclip,
  FileText, Sparkles, Loader,
} from "lucide-react";
import { useAppStore } from "../../store/appStore";
import { callAIStream, newMessageId, markdownToHtml } from "../../lib/ai";
import type { AIMessage } from "../../types";

const SYSTEM_PROMPT = `You are an AI writing assistant integrated into GrgDoc — a professional document editor.
You help users write, edit, improve, format, and analyze documents.
When asked to write content for the document, provide well-formatted, publication-ready text.
When asked to analyze, provide thorough, insightful feedback.
Respond naturally and helpfully. Format your responses with Markdown when appropriate.`;

const STARTER_PROMPTS = [
  "Write a professional executive summary for a business report",
  "Help me improve the clarity and flow of this paragraph",
  "Generate an outline for a research paper on [topic]",
  "Summarize this document in three bullet points",
  "Rewrite this in a more formal academic style",
  "Check this text for logical inconsistencies",
];

export default function AIAdvancedModal() {
  const {
    setShowAIModal, editor, settings, aiMessages,
    addAIMessage, clearAIMessages, isAILoading, setIsAILoading,
  } = useAppStore();

  const [input, setInput] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [insertMode, setInsertMode] = useState<"insert" | "replace">("insert");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, streamingContent]);

  async function handleSend() {
    if (!input.trim() || isAILoading) return;
    const apiKey = settings.aiProviderKeys?.[settings.aiProvider ?? "anthropic"] ?? "";
    if (!apiKey) {
      alert("Please add an API key in File > Settings for the selected provider.");
      return;
    }

    const userMsg: AIMessage = {
      id: newMessageId(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };
    addAIMessage(userMsg);
    setInput("");
    setIsAILoading(true);
    setStreamingContent("");

    try {
      const docContext = editor ? `\n\nDocument context (first 3000 chars):\n${editor.getText().slice(0, 3000)}` : "";
      const system = SYSTEM_PROMPT + docContext;

      let fullContent = "";

      await callAIStream(
        settings.aiProvider ?? "anthropic",
        apiKey,
        settings.aiModel,
        [...aiMessages, userMsg],
        system,
        (chunk) => {
          fullContent += chunk;
          setStreamingContent(fullContent);
        }
      );

      const assistantMsg: AIMessage = {
        id: newMessageId(),
        role: "assistant",
        content: fullContent,
        timestamp: new Date(),
      };
      addAIMessage(assistantMsg);
      setStreamingContent("");
    } catch (err) {
      const errMsg: AIMessage = {
        id: newMessageId(),
        role: "assistant",
        content: `Error: ${err instanceof Error ? err.message : String(err)}`,
        timestamp: new Date(),
      };
      addAIMessage(errMsg);
      setStreamingContent("");
    } finally {
      setIsAILoading(false);
    }
  }

  async function handleInsert(content: string) {
    if (!editor) return;
    const html = await markdownToHtml(content);
    if (insertMode === "replace" && !editor.state.selection.empty) {
      editor.chain().focus().insertContentAt(
        { from: editor.state.selection.from, to: editor.state.selection.to },
        html
      ).run();
    } else {
      editor.chain().focus().insertContent(html).run();
    }
    setShowAIModal(false);
  }

  function handleAttach(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      setInput((prev) => `${prev}\n\n[Attached file: ${file.name}]\n${text.slice(0, 2000)}`);
    });
  }

  function formatTime(d: Date) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowAIModal(false); }}>
      <div className="modal">
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: "linear-gradient(135deg, var(--accent) 0%, #3B1878 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Sparkles size={14} color="#fff" />
            </div>
            <div>
              <span className="modal-title">AI Advanced Mode</span>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 1 }}>
                {settings.aiModel} · {aiMessages.length} messages
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              className="btn-secondary"
              style={{ padding: "4px 8px", fontSize: 11 }}
              onClick={clearAIMessages}
              title="Clear conversation"
            >
              <Trash2 size={12} />
            </button>
            <button
              onClick={() => setShowAIModal(false)}
              style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: 4 }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          <div className="chat-messages">
            {aiMessages.length === 0 && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24 }}>
                <Sparkles size={36} style={{ color: "var(--accent)", opacity: 0.5 }} />
                <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-secondary)" }}>
                  What would you like to write today?
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, maxWidth: 560 }}>
                  {STARTER_PROMPTS.map((p) => (
                    <button
                      key={p}
                      className="btn-secondary"
                      style={{ textAlign: "left", fontSize: 11, padding: "8px 10px", lineHeight: 1.3 }}
                      onClick={() => setInput(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {aiMessages.map((msg) => (
              <div
                key={msg.id}
                style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", gap: 3 }}
              >
                <div className={`chat-msg ${msg.role}`}>
                  {msg.content}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                    {formatTime(msg.timestamp)}
                  </span>
                  {msg.role === "assistant" && (
                    <div style={{ display: "flex", gap: 3 }}>
                      <button
                        className="rb-sm"
                        style={{ padding: 3 }}
                        title="Copy"
                        onClick={() => navigator.clipboard.writeText(msg.content)}
                      >
                        <Copy size={11} />
                      </button>
                      <button
                        className="rb-sm"
                        style={{ padding: 3 }}
                        title="Insert into document"
                        onClick={() => handleInsert(msg.content)}
                      >
                        <FileText size={11} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {streamingContent && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
                <div className="chat-msg assistant">
                  {streamingContent}
                  <span style={{ display: "inline-block", width: 2, height: "1em", background: "var(--accent)", marginLeft: 2, animation: "blink 1s infinite" }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>On insert:</span>
            <button
              className={`rb-sm ${insertMode === "insert" ? "active" : ""}`}
              style={{ padding: "2px 8px", fontSize: 11 }}
              onClick={() => setInsertMode("insert")}
            >
              Append
            </button>
            <button
              className={`rb-sm ${insertMode === "replace" ? "active" : ""}`}
              style={{ padding: "2px 8px", fontSize: 11 }}
              onClick={() => setInsertMode("replace")}
            >
              Replace selection
            </button>
          </div>
          <div className="chat-input-row">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.html,.pdf"
              style={{ display: "none" }}
              onChange={handleAttach}
            />
            <button
              className="rb-sm"
              style={{ padding: 6, flexShrink: 0 }}
              onClick={() => fileInputRef.current?.click()}
              title="Attach file"
            >
              <Paperclip size={15} />
            </button>
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Ask AI anything about your document..."
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
            />
            <button
              className="btn-primary"
              onClick={handleSend}
              disabled={isAILoading || !input.trim()}
            >
              {isAILoading ? (
                <Loader size={15} style={{ animation: "spin 0.7s linear infinite" }} />
              ) : (
                <Send size={15} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
