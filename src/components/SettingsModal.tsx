import { useState } from "react";
import { X, Eye, EyeOff, Check } from "lucide-react";
import { useAppStore } from "../store/appStore";
import { PROVIDERS } from "../lib/ai";

export default function SettingsModal() {
  const { settings, updateSettings, setShowSettingsModal } = useAppStore();

  const [selectedProvider, setSelectedProvider] = useState(settings.aiProvider ?? "anthropic");
  const [localKeys, setLocalKeys] = useState<Record<string, string>>(settings.aiProviderKeys ?? {});
  const [showKey, setShowKey] = useState(false);
  const [localModel, setLocalModel] = useState(settings.aiModel ?? "claude-sonnet-4-5");
  const [localFont, setLocalFont] = useState(settings.defaultFontFamily ?? "Calibri");
  const [localFontSize, setLocalFontSize] = useState(settings.defaultFontSize ?? "12");
  const [localRuler, setLocalRuler] = useState(settings.showRuler ?? true);
  const [localSpell, setLocalSpell] = useState(settings.spellCheck ?? true);

  const provider = PROVIDERS.find((p) => p.id === selectedProvider) ?? PROVIDERS[0];
  const currentKey = localKeys[selectedProvider] ?? "";

  function setKey(val: string) {
    setLocalKeys((prev) => ({ ...prev, [selectedProvider]: val }));
  }

  function handleProviderSelect(id: string) {
    setSelectedProvider(id);
    setShowKey(false);
    // Set a reasonable default model for the new provider
    const p = PROVIDERS.find((pr) => pr.id === id);
    if (p) setLocalModel(p.models[0]?.id ?? "");
  }

  function save() {
    updateSettings({
      aiProvider: selectedProvider,
      aiProviderKeys: localKeys,
      aiModel: localModel,
      defaultFontFamily: localFont,
      defaultFontSize: localFontSize,
      showRuler: localRuler,
      spellCheck: localSpell,
    });
    setShowSettingsModal(false);
  }

  return (
    <div
      className="modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) setShowSettingsModal(false); }}
    >
      <div className="modal" style={{ width: 720, maxHeight: "85vh", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div className="modal-header">
          <span className="modal-title">Settings</span>
          <button
            onClick={() => setShowSettingsModal(false)}
            style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Left: provider list */}
          <div style={{
            width: 180, borderRight: "1px solid var(--border)",
            overflowY: "auto", padding: "8px 0", flexShrink: 0,
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", padding: "0 12px 6px" }}>
              AI Providers
            </div>
            {PROVIDERS.map((p) => {
              const hasKey = !!(localKeys[p.id] ?? "").trim();
              const active = p.id === selectedProvider;
              return (
                <button
                  key={p.id}
                  onClick={() => handleProviderSelect(p.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    width: "100%", padding: "8px 12px",
                    background: active ? "var(--ribbon-btn-active)" : "none",
                    border: "none", cursor: "pointer",
                    color: active ? "var(--accent)" : "var(--text)",
                    fontSize: 13, textAlign: "left",
                    borderLeft: active ? "2px solid var(--accent)" : "2px solid transparent",
                  }}
                >
                  <div style={{
                    width: 24, height: 24, borderRadius: "50%",
                    background: p.color, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, fontWeight: 700, color: p.color === "#1A1A1A" ? "#fff" : "#fff",
                  }}>
                    {p.name.slice(0, 1)}
                  </div>
                  <span style={{ flex: 1, fontWeight: active ? 600 : 400 }}>{p.name}</span>
                  {hasKey && (
                    <Check size={12} style={{ color: "#4CAF50", flexShrink: 0 }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: config */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
            {/* Provider header */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                background: provider.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, fontWeight: 700, color: "#fff",
              }}>
                {provider.name.slice(0, 1)}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)" }}>{provider.name}</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{provider.baseUrl}</div>
              </div>
            </div>

            {/* API Key */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>
                {provider.apiKeyLabel}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type={showKey ? "text" : "password"}
                  className="settings-input"
                  style={{ flex: 1 }}
                  value={currentKey}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder={provider.apiKeyPlaceholder}
                  spellCheck={false}
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 6 }}
                  title={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {provider.id === "openrouter" && (
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                  Get a free key at openrouter.ai — access to 100+ models
                </div>
              )}
            </div>

            {/* Model */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>
                Model
              </div>
              <select
                className="settings-input"
                style={{ width: "100%" }}
                value={localModel}
                onChange={(e) => setLocalModel(e.target.value)}
              >
                {provider.models.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>

            {/* Divider */}
            <div style={{ borderTop: "1px solid var(--border)", marginBottom: 16 }} />

            {/* Editor settings */}
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Editor
            </div>

            <div className="settings-row">
              <div className="settings-label">Default Font</div>
              <input
                className="settings-input"
                value={localFont}
                onChange={(e) => setLocalFont(e.target.value)}
                style={{ minWidth: 180 }}
              />
            </div>
            <div className="settings-row">
              <div className="settings-label">Font Size</div>
              <input
                type="number"
                className="settings-input"
                value={localFontSize}
                onChange={(e) => setLocalFontSize(e.target.value)}
                min={6} max={72}
                style={{ minWidth: 80 }}
              />
            </div>
            <div className="settings-row">
              <div className="settings-label">Show Ruler</div>
              <input
                type="checkbox"
                checked={localRuler}
                onChange={(e) => setLocalRuler(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: "var(--accent)", cursor: "pointer" }}
              />
            </div>
            <div className="settings-row">
              <div className="settings-label">Spell Check</div>
              <input
                type="checkbox"
                checked={localSpell}
                onChange={(e) => setLocalSpell(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: "var(--accent)", cursor: "pointer" }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="modal-footer"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}
        >
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
            Developed by: <span style={{ color: "var(--accent)", fontWeight: 600 }}>Monescu Teodor</span>
            <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
            <span style={{ color: "var(--text-secondary)" }}>GrgDoc v1.0.0</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-secondary" onClick={() => setShowSettingsModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
