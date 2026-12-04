import { useState, useRef, useEffect } from "react";
import { Send, X, Bot, User, Trash2, Loader, CheckCircle, Folder } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { useAppStore } from "../../store/appStore";
import { getProvider } from "../../lib/ai";

interface DisplayMsg {
  role: "user" | "assistant";
  content: string;
  fileOps?: Array<{ path: string; op: string; status: "done" | "error" }>;
}

interface Props {
  currentFile: string | null;
  currentCode: string;
  workingFolder: string | null;
  onInsertCode: (code: string) => void;
  onReplaceFile: (code: string) => void;
  onFileCreated: (path: string, content: string) => void;
  onClose: () => void;
  width: number;
  onResize: (w: number) => void;
}

const TOOLS_ANTHROPIC = [
  {
    name: "write_file",
    description: "Create or overwrite a file with the given content. Use this for every file when building an app.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "File path relative to working folder (e.g. 'index.html', 'src/app.py', 'css/style.css')" },
        content: { type: "string", description: "Complete file content to write" },
      },
      required: ["path", "content"],
    },
  },
  {
    name: "read_file",
    description: "Read the contents of an existing file",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "File path relative to working folder" },
      },
      required: ["path"],
    },
  },
  {
    name: "list_files",
    description: "List files and directories in a folder",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "Folder path relative to working folder, use '.' for root" },
      },
      required: ["path"],
    },
  },
];

const TOOLS_OPENAI = TOOLS_ANTHROPIC.map((t) => ({
  type: "function" as const,
  function: { name: t.name, description: t.description, parameters: t.input_schema },
}));

function extractCodeBlocks(content: string) {
  const blocks: Array<{ lang: string; code: string }> = [];
  const regex = /```([\w]*)\n([\s\S]*?)```/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    blocks.push({ lang: match[1].trim(), code: match[2].trim() });
  }
  return blocks;
}

export default function AIChatPane({
  currentFile, currentCode, workingFolder,
  onInsertCode, onReplaceFile, onFileCreated,
  onClose, width, onResize,
}: Props) {
  const { settings } = useAppStore();
  const [msgs, setMsgs] = useState<DisplayMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [aiFolder, setAiFolder] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const effectiveFolder = aiFolder ?? workingFolder;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading]);

  async function pickFolder() {
    try {
      const sel = await open({ directory: true, multiple: false });
      if (typeof sel === "string") setAiFolder(sel);
    } catch {}
  }

  function resolvePath(rel: string): string {
    if (!effectiveFolder) return rel;
    const relNorm = rel.replace(/\//g, "\\").replace(/^[/\\]+/, "");
    return `${effectiveFolder}\\${relNorm}`;
  }

  async function executeTool(name: string, input: Record<string, string>): Promise<{ result: string; displayPath: string }> {
    const displayPath = input.path ?? ".";
    try {
      if (name === "write_file") {
        const fullPath = resolvePath(input.path);
        await invoke("save_file", { path: fullPath, content: input.content });
        onFileCreated(fullPath, input.content);
        return { result: `File written: ${input.path} (${input.content.length} chars)`, displayPath };
      } else if (name === "read_file") {
        const fullPath = resolvePath(input.path);
        const content = await invoke<string>("read_file", { path: fullPath });
        return { result: content, displayPath };
      } else if (name === "list_files") {
        const folderPath = !input.path || input.path === "."
          ? (effectiveFolder ?? ".")
          : resolvePath(input.path);
        const entries = await invoke<Array<{ name: string; isDir: boolean }>>("list_dir", { path: folderPath });
        const list = entries.map((e) => `${e.isDir ? "[dir]" : "[file]"} ${e.name}`).join("\n");
        return { result: list || "(empty)", displayPath };
      }
      return { result: "Unknown tool", displayPath };
    } catch (e) {
      return { result: `Error: ${e}`, displayPath };
    }
  }

  function parseRetryAfter(msg: string): number {
    const m = msg.match(/try again in ([\d.]+)s/i);
    if (m) return Math.ceil(parseFloat(m[1])) + 1;
    return 20;
  }

  async function fetchWithRetry(url: string, opts: RequestInit): Promise<any> {
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(url, opts);
      const data = await res.json() as any;
      const errMsg: string = data.error?.message ?? JSON.stringify(data.error ?? "");
      if (res.status === 429 || errMsg.toLowerCase().includes("rate limit")) {
        const wait = parseRetryAfter(errMsg);
        setNotice(`⏳ Rate limit — se reîncearcă în ${wait}s…`);
        await new Promise((r) => setTimeout(r, wait * 1000));
        setNotice("");
        continue;
      }
      return data;
    }
    throw new Error("Rate limit persistent — încearcă din nou peste un minut.");
  }

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");

    const baseMsgs: DisplayMsg[] = [...msgs, { role: "user", content: userMsg }];
    setMsgs(baseMsgs);
    setLoading(true);

    try {
      const providerId = settings.aiProvider ?? "anthropic";
      const apiKey = settings.aiProviderKeys?.[providerId] ?? "";
      if (!apiKey) {
        setMsgs([...baseMsgs, { role: "assistant", content: "⚠️ Adaugă un API key în File > Settings." }]);
        return;
      }

      const provider = getProvider(providerId);
      const folderInfo = effectiveFolder
        ? `\nWorking folder: ${effectiveFolder}`
        : "\n(No working folder — select one to enable file creation)";
      const fileCtx = currentFile
        ? `\nCurrent file: ${currentFile}\n\`\`\`\n${currentCode.slice(0, 1500)}\n\`\`\``
        : "";
      const systemPrompt = `You are an expert coding assistant with file system access.${folderInfo}${fileCtx}

You have tools: write_file, read_file, list_files. When asked to build an app or project, use write_file for every file needed. Create complete, working code. After writing all files, give a brief summary of what was created.`;

      // Build history from display messages (text only — no tool internals between turns)
      const historyMsgs: Array<{ role: string; content: string }> = [];
      for (const m of msgs) {
        historyMsgs.push({ role: m.role, content: m.content || "(no text)" });
      }

      const fileOps: Array<{ path: string; op: string; status: "done" | "error" }> = [];
      let finalText = "";

      if (provider.isOpenAICompat) {
        const apiMsgs: any[] = [
          { role: "system", content: systemPrompt },
          ...historyMsgs,
          { role: "user", content: userMsg },
        ];

        for (let iter = 0; iter < 10; iter++) {
          const data = await fetchWithRetry(`${provider.baseUrl}/chat/completions`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ model: settings.aiModel, max_tokens: 2048, messages: apiMsgs, tools: TOOLS_OPENAI }),
          });
          if (data.error) throw new Error(data.error.message ?? JSON.stringify(data.error));

          const choice = data.choices?.[0];
          const assistantMsg = choice?.message;
          if (!assistantMsg) break;
          apiMsgs.push(assistantMsg);

          if (choice.finish_reason === "tool_calls" && assistantMsg.tool_calls?.length) {
            for (const tc of assistantMsg.tool_calls) {
              let toolInput: Record<string, string> = {};
              try { toolInput = JSON.parse(tc.function.arguments); } catch {}
              const { result, displayPath } = await executeTool(tc.function.name, toolInput);
              const isErr = result.startsWith("Error:");
              fileOps.push({ path: displayPath, op: tc.function.name, status: isErr ? "error" : "done" });
              apiMsgs.push({ role: "tool", tool_call_id: tc.id, content: result });
            }
          } else {
            finalText = assistantMsg.content ?? "";
            break;
          }
        }
      } else {
        // Anthropic
        const apiMsgs: any[] = [
          ...historyMsgs,
          { role: "user", content: userMsg },
        ];

        for (let iter = 0; iter < 10; iter++) {
          const data = await fetchWithRetry("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": apiKey,
              "anthropic-version": "2023-06-01",
              "anthropic-dangerous-direct-browser-access": "true",
            },
            body: JSON.stringify({
              model: settings.aiModel,
              max_tokens: 2048,
              system: systemPrompt,
              tools: TOOLS_ANTHROPIC,
              messages: apiMsgs,
            }),
          });
          if (data.type === "error" || data.error) throw new Error(data.error?.message ?? JSON.stringify(data));

          const content: any[] = data.content ?? [];
          const textParts = content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
          const toolUseParts = content.filter((c) => c.type === "tool_use");

          apiMsgs.push({ role: "assistant", content });

          if (data.stop_reason === "tool_use" && toolUseParts.length > 0) {
            const toolResults: any[] = [];
            for (const tu of toolUseParts) {
              const { result, displayPath } = await executeTool(tu.name, tu.input ?? {});
              const isErr = result.startsWith("Error:");
              fileOps.push({ path: displayPath, op: tu.name, status: isErr ? "error" : "done" });
              toolResults.push({ type: "tool_result", tool_use_id: tu.id, content: result });
            }
            apiMsgs.push({ role: "user", content: toolResults });
          } else {
            finalText = textParts;
            break;
          }
        }
      }

      // Notification
      const written = fileOps.filter((f) => f.op === "write_file" && f.status === "done").length;
      if (written > 0) {
        setNotice(`${written} fișier${written > 1 ? "e" : ""} create/actualizate`);
        setTimeout(() => setNotice(""), 4000);
      } else if (fileOps.length === 0 && finalText && currentFile) {
        // Fallback: single code block auto-apply
        const blocks = extractCodeBlocks(finalText);
        if (blocks.length === 1) {
          onReplaceFile(blocks[0].code);
          setNotice("Cod aplicat și salvat");
          setTimeout(() => setNotice(""), 3000);
        }
      }

      setMsgs([...baseMsgs, {
        role: "assistant",
        content: finalText,
        fileOps: fileOps.length > 0 ? fileOps : undefined,
      }]);
    } catch (e) {
      setMsgs([...baseMsgs, { role: "assistant", content: `Eroare: ${e}` }]);
    } finally {
      setLoading(false);
    }
  }

  function renderContent(content: string) {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith("```")) {
        const lines = part.slice(3).split("\n");
        const lang = lines[0].trim();
        const code = lines.slice(1).join("\n").replace(/```$/, "").trim();
        return (
          <div key={i} style={{ margin: "8px 0", borderRadius: 6, overflow: "hidden", border: "1px solid var(--border)" }}>
            <div style={{ background: "var(--surface)", padding: "4px 10px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{lang || "code"}</span>
              <button onClick={() => onInsertCode(code)}
                style={{ fontSize: 10, padding: "2px 8px", background: "var(--accent)", border: "none", borderRadius: 3, color: "#fff", cursor: "pointer" }}>
                Insert
              </button>
            </div>
            <pre style={{ margin: 0, padding: "8px 10px", fontSize: 12, overflowX: "auto", background: "#1e1e1e", color: "#d4d4d4", lineHeight: 1.5 }}>
              <code>{code}</code>
            </pre>
          </div>
        );
      }
      return <span key={i} style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{part}</span>;
    });
  }

  function startResize(e: React.MouseEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;
    function onMove(ev: MouseEvent) { onResize(Math.max(220, startW - (ev.clientX - startX))); }
    function onUp() { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  const folderName = effectiveFolder
    ? (effectiveFolder.split(/[/\\]/).filter(Boolean).pop() ?? effectiveFolder)
    : null;

  return (
    <div style={{ width, minWidth: 220, maxWidth: 600, display: "flex", flexDirection: "column", background: "var(--surface)", borderLeft: "1px solid var(--border)", position: "relative", flexShrink: 0 }}>
      {/* Resize handle */}
      <div onMouseDown={startResize}
        style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, cursor: "col-resize", zIndex: 10 }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--accent)44")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      />

      {/* Notice banner */}
      {notice && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: "#166534", color: "#bbf7d0", fontSize: 11 }}>
          <CheckCircle size={12} />
          <span>{notice}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Bot size={15} style={{ color: "var(--accent)" }} />
          <span style={{ fontSize: 12, fontWeight: 600 }}>AI Assistant</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => setMsgs([])} title="Clear chat" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 3, borderRadius: 3 }}>
            <Trash2 size={13} />
          </button>
          <button onClick={onClose} title="Close" style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 3, borderRadius: 3 }}>
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Working folder row */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderBottom: "1px solid var(--border)", background: "var(--surface-hover)" }}>
        <Folder size={12} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
        <span style={{ fontSize: 11, color: "var(--text-secondary)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={effectiveFolder ?? ""}>
          {folderName ?? "Niciun folder"}
        </span>
        <button onClick={pickFolder}
          style={{ fontSize: 10, padding: "2px 7px", background: "var(--accent)22", border: "1px solid var(--accent)44", borderRadius: 3, color: "var(--accent)", cursor: "pointer", flexShrink: 0 }}>
          {folderName ? "Schimbă" : "Alege"}
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 10 }}>
        {msgs.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--text-secondary)", fontSize: 12, padding: "24px 8px" }}>
            <Bot size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
            <div>Spune-mi ce să construiesc.</div>
            <div style={{ marginTop: 6, opacity: 0.7 }}>Selectează un folder și pot crea fișiere direct.</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 8, flexDirection: m.role === "user" ? "row-reverse" : "row", alignItems: "flex-start" }}>
            <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: "50%", background: m.role === "user" ? "var(--accent)" : "var(--surface-hover)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {m.role === "user" ? <User size={13} color="#fff" /> : <Bot size={13} style={{ color: "var(--accent)" }} />}
            </div>
            <div style={{ maxWidth: "85%", display: "flex", flexDirection: "column", gap: 4 }}>
              {m.fileOps && m.fileOps.length > 0 && (
                <div style={{ padding: "6px 10px", borderRadius: 6, background: "var(--surface-hover)", border: "1px solid var(--border)", fontSize: 11 }}>
                  {m.fileOps.map((op, j) => (
                    <div key={j} style={{ display: "flex", alignItems: "center", gap: 5, padding: "2px 0", color: op.status === "error" ? "#f87171" : "#86efac" }}>
                      {op.status === "done" ? <CheckCircle size={10} /> : <X size={10} />}
                      <span style={{ fontFamily: "monospace" }}>
                        {op.op === "write_file" ? "✎" : op.op === "read_file" ? "👁" : "📂"} {op.path}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {m.content && (
                <div style={{
                  padding: "8px 10px", borderRadius: 8, fontSize: 12,
                  background: m.role === "user" ? "var(--accent)22" : "var(--surface-hover)",
                  border: "1px solid var(--border)", color: "var(--text)",
                }}>
                  {renderContent(m.content)}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--surface-hover)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={13} style={{ color: "var(--accent)" }} />
            </div>
            <Loader size={14} style={{ animation: "spin 0.7s linear infinite", color: "var(--accent)" }} />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "8px 10px", borderTop: "1px solid var(--border)", display: "flex", gap: 6 }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={effectiveFolder ? "Fă-mi o aplicație todo…" : "Alege un folder pentru a crea fișiere"}
          rows={2}
          style={{ flex: 1, fontSize: 12, padding: "6px 8px", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--text)", resize: "none", fontFamily: "inherit", outline: "none" }}
        />
        <button onClick={send} disabled={loading}
          style={{ width: 32, background: "var(--accent)", border: "none", borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Send size={14} color="#fff" />
        </button>
      </div>
    </div>
  );
}
