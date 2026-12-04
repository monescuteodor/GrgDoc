import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextStyle from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import FontFamily from "@tiptap/extension-font-family";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Table from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import Typography from "@tiptap/extension-typography";
import Placeholder from "@tiptap/extension-placeholder";
import { FontSize } from "../../lib/extensions/FontSize";
import { LineHeight } from "../../lib/extensions/LineHeight";
import { useAppStore } from "../../store/appStore";

const INITIAL_CONTENT = `<h1>Welcome to GrgDoc</h1>
<p>Your AI-powered document editor. Start typing or use the <strong>AI tab</strong> to write with any AI provider.</p>
<p>Key features:</p>
<ul>
  <li>Full-featured document editing with rich formatting</li>
  <li>AI writing assistance — Anthropic, Groq, OpenAI, OpenRouter and more</li>
  <li>AI content detection widget</li>
  <li>Export to 15+ formats via Pandoc</li>
</ul>
<p>To get started, go to <strong>File > Settings</strong>, pick your AI provider and add your API key.</p>`;

export default function DocumentCanvas() {
  const {
    setEditor, setWordCount, setCharCount, setPageCount,
    setIsDirty, settings,
  } = useAppStore();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      LineHeight,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }),
      Image.configure({ inline: false, allowBase64: true }),
      Link.configure({ openOnClick: false }),
      Subscript,
      Superscript,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Typography,
      Placeholder.configure({
        placeholder: "Start typing your document here...",
      }),
    ],
    content: INITIAL_CONTENT,
    editorProps: {
      attributes: {
        class: "tiptap-editor",
        spellcheck: settings.spellCheck ? "true" : "false",
      },
    },
    onUpdate({ editor }) {
      setIsDirty(true);
      const text = editor.getText();
      const words = text.trim().split(/\s+/).filter(Boolean);
      setWordCount(words.length);
      setCharCount(text.replace(/\s/g, "").length);

      // Estimate pages based on content length (rough approximation)
      const contentHeight = editor.view.dom.scrollHeight;
      const pageHeight = 931; // inner height of A4 at 96px/in
      setPageCount(Math.max(1, Math.ceil(contentHeight / pageHeight)));
    },
  });

  useEffect(() => {
    if (editor) {
      setEditor(editor);
      // Initial counts
      const text = editor.getText();
      const words = text.trim().split(/\s+/).filter(Boolean);
      setWordCount(words.length);
      setCharCount(text.replace(/\s/g, "").length);
    }
    return () => { if (editor) setEditor(null); };
  }, [editor]);

  // Apply zoom
  useEffect(() => {
    const page = document.querySelector(".a4-page") as HTMLElement;
    if (page) {
      const scale = settings.zoom / 100;
      page.style.transform = `scale(${scale})`;
      page.style.transformOrigin = "top center";
      // Adjust container height to prevent scroll jump
      page.style.marginBottom = `${-(1 - scale) * 1123 * 0.5}px`;
    }
  }, [settings.zoom]);

  // Global keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!editor) return;
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "s":
            e.preventDefault();
            useAppStore.getState().setShowFileBackstage(true);
            break;
          case "n":
            e.preventDefault();
            useAppStore.getState().setShowFileBackstage(true);
            break;
          case "o":
            e.preventDefault();
            useAppStore.getState().setShowFileBackstage(true);
            break;
          case "p":
            e.preventDefault();
            window.print();
            break;
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editor]);

  return (
    <div
      className="a4-page"
      style={{ transformOrigin: "top center" }}
      id="a4-page"
    >
      <EditorContent editor={editor} />
    </div>
  );
}
