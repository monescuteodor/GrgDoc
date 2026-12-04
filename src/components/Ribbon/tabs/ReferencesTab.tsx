import { BookOpen, Quote, Hash } from "lucide-react";
import { useAppStore } from "../../../store/appStore";

export default function ReferencesTab() {
  const { editor } = useAppStore();

  function insertFootnote() {
    if (!editor) return;
    const num = document.querySelectorAll("[data-footnote]").length + 1;
    editor.chain().focus().insertContent(
      `<sup data-footnote="${num}">[${num}]</sup>`
    ).run();
  }

  function insertBlockquote() {
    editor?.chain().focus().setBlockquote().run();
  }

  function insertTableOfContents() {
    if (!editor) return;
    const headings = Array.from(document.querySelectorAll(".tiptap-editor h1, .tiptap-editor h2, .tiptap-editor h3"));
    if (headings.length === 0) {
      alert("No headings found in document. Add headings first.");
      return;
    }
    const toc = headings.map((h) => {
      const level = parseInt(h.tagName[1]);
      const indent = "&nbsp;".repeat((level - 1) * 4);
      return `<p>${indent}${h.textContent}</p>`;
    }).join("");
    editor.chain().focus().insertContent(
      `<p><strong>Table of Contents</strong></p>${toc}<hr/>`
    ).run();
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertTableOfContents} title="Table of Contents">
            <BookOpen size={18} />
            <span style={{ fontSize: 10 }}>Table of Contents</span>
          </button>
        </div>
        <span className="ribbon-group-label">Table of Contents</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertFootnote} title="Insert Footnote">
            <Hash size={18} />
            <span>Footnote</span>
          </button>
        </div>
        <span className="ribbon-group-label">Footnotes</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertBlockquote} title="Insert Citation">
            <Quote size={18} />
            <span>Citation</span>
          </button>
        </div>
        <span className="ribbon-group-label">Citations</span>
      </div>
    </>
  );
}
