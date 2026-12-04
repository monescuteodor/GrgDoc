import { Mail, Users, Edit } from "lucide-react";
import { useAppStore } from "../../../store/appStore";

export default function MailingsTab() {
  const { editor } = useAppStore();

  function insertEnvelope() {
    if (!editor) return;
    const to = prompt("Recipient address:");
    if (!to) return;
    const from = prompt("Return address (your address):");
    editor.chain().focus().insertContent(
      `<p style="text-align:right; margin-bottom: 60px; font-family: Arial;">${from ?? ""}</p>` +
      `<p style="margin-left: 200px; font-family: Arial;">${to}</p><hr/>`
    ).run();
  }

  function insertLabel() {
    if (!editor) return;
    const text = prompt("Label text:");
    if (!text) return;
    editor.chain().focus().insertContent(
      `<p style="border:1px solid #999; padding:8px 12px; display:inline-block; font-family:Arial; font-size:11pt;">${text}</p>`
    ).run();
  }

  function mailMergeInfo() {
    alert(
      "Mail Merge\n\n" +
      "To use mail merge:\n" +
      "1. Write your document with placeholders like {{Name}}, {{Address}}\n" +
      "2. Use the AI tab to generate personalized content\n" +
      "3. Full CSV-based mail merge is coming in a future version."
    );
  }

  return (
    <>
      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" title="Insert Envelope" onClick={insertEnvelope}>
            <Mail size={18} />
            <span>Envelopes</span>
          </button>
          <button className="rb" title="Insert Label" onClick={insertLabel}>
            <Edit size={18} />
            <span>Labels</span>
          </button>
        </div>
        <span className="ribbon-group-label">Create</span>
      </div>

      <div className="ribbon-group">
        <div className="ribbon-group-buttons">
          <button className="rb" title="Mail Merge info" onClick={mailMergeInfo}>
            <Users size={18} />
            <span style={{ fontSize: 10 }}>Mail Merge</span>
          </button>
        </div>
        <span className="ribbon-group-label">Start Mail Merge</span>
      </div>

      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          flex: 1, color: "var(--text-muted)", fontSize: 12,
          fontStyle: "italic",
        }}
      >
        {'Use {{Name}}, {{Address}} as merge fields'}
      </div>
    </>
  );
}
