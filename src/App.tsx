import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { StatusPage } from "./pages/StatusPage";
import { AnalyzePage } from "./pages/AnalyzePage";
import { CleanPage } from "./pages/CleanPage";
import { UninstallPage } from "./pages/UninstallPage";
import { OptimizePage } from "./pages/OptimizePage";
import { PurgePage } from "./pages/PurgePage";
import { InstallerPage } from "./pages/InstallerPage";
import { ProcessPage } from "./pages/ProcessPage";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { AnimatePresence } from "motion/react";
import { translations } from "./i18n";
import { useAppStore } from "./stores/appStore";
import { useCleanStore } from "./stores/cleanStore";
import { useUninstallStore } from "./stores/uninstallStore";
import { useOptimizeStore } from "./stores/optimizeStore";
import { usePurgeStore } from "./stores/purgeStore";
import { useInstallerStore } from "./stores/installerStore";

type Lang = "en" | "zh";
export const LangContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (typeof translations)["en"];
}>({
  lang: "zh",
  setLang: () => {},
  t: translations.zh,
});

export function useLang() {
  return useContext(LangContext);
}

export default function App() {
  const { currentPage, theme } = useAppStore();
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "en");
  const t = translations[lang];
  const [sidebarWidth, setSidebarWidth] = useState(200);
  const isDragging = useRef(false);

  useEffect(() => {
    if (theme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", prefersDark);
      const handler = (e: MediaQueryListEvent) => document.documentElement.classList.toggle("dark", e.matches);
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    useCleanStore.getState().scan();
    useUninstallStore.getState().loadApps();
    useOptimizeStore.getState().check();
    usePurgeStore.getState().scan();
    useInstallerStore.getState().scan();
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;

    const onMouseMove = (ev: MouseEvent) => {
      if (!isDragging.current) return;
      const newWidth = Math.max(160, Math.min(280, startWidth + ev.clientX - startX));
      setSidebarWidth(newWidth);
    };

    const onMouseUp = () => {
      isDragging.current = false;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, [sidebarWidth]);

  return (
    <LangContext.Provider value={{ lang, setLang: (l: Lang) => { localStorage.setItem("lang", l); setLang(l); }, t }}>
      <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans selection:bg-primary/20">
        {/* Ambient radial gradients — required for backdrop-filter to have content to blur */}
        <div
          className="pointer-events-none fixed z-0"
          style={{ top: 0, right: 0, bottom: 0, left: 0 }}
        >
          {/* Warm amber glow — top left */}
          <div
            className="absolute rounded-full"
            style={{
              top: "-20%", left: "-10%",
              width: "60%", height: "60%",
              background: "radial-gradient(ellipse at center, rgba(224,122,47,0.08), transparent 65%)",
              filter: "blur(80px)",
            }}
          />
          {/* Green glow — bottom right */}
          <div
            className="absolute rounded-full"
            style={{
              bottom: "-20%", right: "-10%",
              width: "55%", height: "55%",
              background: "radial-gradient(ellipse at center, rgba(52,199,89,0.06), transparent 65%)",
              filter: "blur(80px)",
            }}
          />
          {/* Blue glow — center right */}
          <div
            className="absolute rounded-full"
            style={{
              top: "25%", right: "10%",
              width: "40%", height: "40%",
              background: "radial-gradient(ellipse at center, rgba(50,173,230,0.05), transparent 65%)",
              filter: "blur(70px)",
            }}
          />
          {/* Purple glow — bottom left */}
          <div
            className="absolute rounded-full"
            style={{
              bottom: "15%", left: "15%",
              width: "30%", height: "30%",
              background: "radial-gradient(ellipse at center, rgba(175,82,222,0.04), transparent 65%)",
              filter: "blur(60px)",
            }}
          />
        </div>

        {/* Main Container */}
        <div className="relative z-10 flex w-full h-full p-3">
          <Sidebar style={{ width: sidebarWidth }} />

          {/* Resizer */}
          <div
            onMouseDown={handleMouseDown}
            className="w-1.5 cursor-col-resize flex items-center justify-center shrink-0 group mx-0.5 rounded-full"
          >
            <div className="w-px h-8 rounded-full bg-border group-hover:bg-primary/40 transition-colors duration-150" />
          </div>

          {/* Content Area — Glass panel */}
          <main className="glass flex-1 relative rounded-2xl overflow-hidden flex flex-col min-w-0">
            <div className="flex-1 overflow-y-auto p-6 relative">
              <ErrorBoundary key={currentPage}>
                <AnimatePresence mode="wait">
                  {currentPage === "status" && <StatusPage key="status" />}
                  {currentPage === "clean" && <CleanPage key="clean" />}
                  {currentPage === "uninstall" && <UninstallPage key="uninstall" />}
                  {currentPage === "optimize" && <OptimizePage key="optimize" />}
                  {currentPage === "analyze" && <AnalyzePage key="analyze" />}
                  {currentPage === "purge" && <PurgePage key="purge" />}
                  {currentPage === "installer" && <InstallerPage key="installer" />}
                  {currentPage === "process" && <ProcessPage key="process" />}
                </AnimatePresence>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </LangContext.Provider>
  );
}
