import { useAppStore } from "../../store/appStore";
import { Code } from "lucide-react";
import type { RibbonTab } from "../../types";
import HomeTab from "./tabs/HomeTab";
import AITab from "./tabs/AITab";
import InsertTab from "./tabs/InsertTab";
import DesignTab from "./tabs/DesignTab";
import LayoutTab from "./tabs/LayoutTab";
import ReferencesTab from "./tabs/ReferencesTab";
import MailingsTab from "./tabs/MailingsTab";
import ReviewTab from "./tabs/ReviewTab";
import ViewTab from "./tabs/ViewTab";
import HelpTab from "./tabs/HelpTab";

const TABS: { id: RibbonTab; label: string }[] = [
  { id: "Home", label: "Home" },
  { id: "AI", label: "AI" },
  { id: "Insert", label: "Insert" },
  { id: "Design", label: "Design" },
  { id: "Layout", label: "Layout" },
  { id: "References", label: "References" },
  { id: "Mailings", label: "Mailings" },
  { id: "Review", label: "Review" },
  { id: "View", label: "View" },
  { id: "Help", label: "Help" },
];

function TabContent({ tab }: { tab: RibbonTab }) {
  switch (tab) {
    case "Home": return <HomeTab />;
    case "AI": return <AITab />;
    case "Insert": return <InsertTab />;
    case "Design": return <DesignTab />;
    case "Layout": return <LayoutTab />;
    case "References": return <ReferencesTab />;
    case "Mailings": return <MailingsTab />;
    case "Review": return <ReviewTab />;
    case "View": return <ViewTab />;
    case "Help": return <HelpTab />;
    default: return null;
  }
}

export default function Ribbon() {
  const { activeTab, setActiveTab, setShowFileBackstage, codeModeActive, setCodeModeActive } = useAppStore();

  return (
    <div className="ribbon">
      <div className="ribbon-tabs">
        <button
          className="ribbon-tab file-tab"
          onClick={() => setShowFileBackstage(true)}
        >
          File
        </button>
        {!codeModeActive && TABS.map((t) => (
          <button
            key={t.id}
            className={`ribbon-tab ${activeTab === t.id ? "active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        {/* Code Mode toggle */}
        <button
          className={`ribbon-tab`}
          onClick={() => setCodeModeActive(!codeModeActive)}
          title={codeModeActive ? "Back to Document" : "Switch to Code Mode"}
          style={{
            marginLeft: "auto",
            display: "flex", alignItems: "center", gap: 5,
            background: codeModeActive ? "var(--accent)" : undefined,
            color: codeModeActive ? "#fff" : "var(--accent)",
            fontWeight: 600,
            border: codeModeActive ? "none" : "1px solid var(--accent)44",
            borderRadius: 4,
            padding: "2px 10px",
          }}
        >
          <Code size={13} />
          {codeModeActive ? "< Doc" : "Code"}
        </button>
      </div>
      {!codeModeActive && (
        <div className="ribbon-content">
          <TabContent tab={activeTab} />
        </div>
      )}
    </div>
  );
}
