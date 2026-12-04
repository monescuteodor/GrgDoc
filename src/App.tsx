import { useEffect, lazy, Suspense } from "react";
import { useAppStore } from "./store/appStore";
import { getSystemFonts } from "./lib/tauri";
import TitleBar from "./components/TitleBar";
import Ribbon from "./components/Ribbon/Ribbon";
import DocumentCanvas from "./components/Editor/DocumentCanvas";
import Ruler from "./components/Editor/Ruler";
import StatusBar from "./components/StatusBar";
import FileBackstage from "./components/FileBackstage";
import AIDetectionWidget from "./components/AI/AIDetectionWidget";
import AIAdvancedModal from "./components/AI/AIAdvancedModal";
import SettingsModal from "./components/SettingsModal";

const CodeMode = lazy(() => import("./components/CodeMode/CodeMode"));

export default function App() {
  const {
    theme,
    showFileBackstage,
    showAIModal,
    showSettingsModal,
    setSystemFonts,
    settings,
    codeModeActive,
  } = useAppStore();

  useEffect(() => {
    getSystemFonts().then((fonts) => {
      if (fonts.length > 0) setSystemFonts(fonts);
    });
  }, []);

  return (
    <div className={`app-root ${theme}`} style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      <TitleBar />
      <Ribbon />

      {codeModeActive ? (
        <Suspense fallback={<div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)", fontSize: 14 }}>Loading Code Mode…</div>}>
          <CodeMode />
        </Suspense>
      ) : (
        <div className="workspace">
          <div className="document-area">
            {settings.showRuler && <Ruler />}
            <div className="canvas-scroll" id="canvas-scroll">
              <DocumentCanvas />
            </div>
          </div>
          <AIDetectionWidget />
        </div>
      )}

      {!codeModeActive && <StatusBar />}

      {showFileBackstage && <FileBackstage />}
      {showAIModal && <AIAdvancedModal />}
      {showSettingsModal && <SettingsModal />}
    </div>
  );
}
