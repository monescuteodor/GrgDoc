import { Image, Table, Link, Minus, Code, FileText } from "lucide-react";
import { useAppStore } from "../../../store/appStore";

export default function InsertTab() {
  const { editor } = useAppStore();

  function insertTable() {
    editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }

  function insertImage() {
    const url = prompt("Image URL:");
    if (url) editor?.chain().focus().setImage({ src: url }).run();
  }

  function insertLink() {
    const url = prompt("Link URL:");
    if (url) editor?.chain().focus().setLink({ href: url }).run();
  }

  function insertHR() {
    editor?.chain().focus().setHorizontalRule().run();
  }

  function insertCode() {
    editor?.chain().focus().toggleCode().run();
  }

  function insertPageBreak() {
    editor?.chain().focus().insertContent("<p>​</p>").run();
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertPageBreak} title="Page Break">
            <FileText size={18} />
            <span>Page Break</span>
          </button>
        </div>
        <span className="ribbon-group-label">Pages</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertTable} title="Insert Table">
            <Table size={18} />
            <span>Table</span>
          </button>
        </div>
        <span className="ribbon-group-label">Tables</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertImage} title="Insert Image">
            <Image size={18} />
            <span>Image</span>
          </button>
        </div>
        <span className="ribbon-group-label">Illustrations</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertLink} title="Insert Link">
            <Link size={18} />
            <span>Link</span>
          </button>
        </div>
        <span className="ribbon-group-label">Links</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" onClick={insertHR} title="Horizontal Rule">
            <Minus size={18} />
            <span>Rule</span>
          </button>
          <button className="rb" onClick={insertCode} title="Inline Code">
            <Code size={18} />
            <span>Code</span>
          </button>
        </div>
        <span className="ribbon-group-label">Symbols</span>
      </div>
    </>
  );
}
