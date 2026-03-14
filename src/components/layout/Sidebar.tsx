import { motion } from "motion/react";
import { LayoutDashboard, Sparkles, Trash2, HardDrive, Zap, Code2, Download, Activity, Globe, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLang } from "@/App";
import { useAppStore, type Page } from "@/stores/appStore";
import { navSpring } from "@/lib/motion";
import type { CSSProperties } from "react";

const navItems: { id: Page; labelKey: string; icon: typeof LayoutDashboard; color: string; activeBg: string }[] = [
  { id: "status", labelKey: "dashboard", icon: LayoutDashboard, color: "text-chart-1", activeBg: "bg-chart-1/10" },
  { id: "clean", labelKey: "deepClean", icon: Sparkles, color: "text-chart-3", activeBg: "bg-chart-3/10" },
  { id: "uninstall", labelKey: "uninstaller", icon: Trash2, color: "text-chart-1", activeBg: "bg-chart-1/10" },
  { id: "optimize", labelKey: "optimization", icon: Zap, color: "text-chart-4", activeBg: "bg-chart-4/10" },
  { id: "analyze", labelKey: "diskAnalyzer", icon: HardDrive, color: "text-chart-5", activeBg: "bg-chart-5/10" },
  { id: "purge", labelKey: "artifactsPurge", icon: Code2, color: "text-chart-2", activeBg: "bg-chart-2/10" },
  { id: "installer", labelKey: "installerCleanupNav", icon: Download, color: "text-chart-3", activeBg: "bg-chart-3/10" },
  { id: "process", labelKey: "processManager", icon: Activity, color: "text-chart-5", activeBg: "bg-chart-5/10" },
];

export function Sidebar({ style }: { style?: CSSProperties }) {
  const { currentPage, setPage, theme, setTheme } = useAppStore();
  const { t, lang, setLang } = useLang();

  return (
    <aside style={style} className="flex flex-col gap-4 py-4 px-3 shrink-0 overflow-hidden">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-2 mb-2">
        <div className="w-9 h-9 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center border border-primary/20">
          <svg viewBox="0 0 200 200" className="w-5 h-5 text-primary" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M160.5,140.2 C169.8,141.5 178.2,144.1 185.1,148.2 C186.5,149.0 185.8,151.2 184.2,151.2 L145.5,151.2 L100.5,151.2 L70.5,151.2 C68.5,151.2 67.2,149.2 68.2,147.5 C75.5,135.2 78.2,120.5 75.5,105.2 C73.2,92.5 65.5,82.2 55.2,75.5 C42.5,67.2 28.2,65.5 18.5,68.2 C15.2,69.1 12.5,66.2 14.2,63.2 C22.5,48.2 38.5,35.5 58.5,30.2 C85.5,23.2 115.5,30.2 138.5,48.2 C165.5,69.2 178.5,102.2 160.5,140.2 Z" />
            <circle cx="65" cy="65" r="8" fill="white" />
            <path d="M30.5,110.2 C25.5,120.2 25.5,135.2 35.5,145.2" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M45.5,115.2 C40.5,125.2 40.5,140.2 50.5,150.2" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M60.5,120.2 C55.5,130.2 55.5,145.2 65.5,155.2" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none" />
          </svg>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="text-base font-bold tracking-tight text-foreground">Mole</h1>
            <span className="text-[10px] text-muted-foreground font-mono">v1.0</span>
          </div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">{t.macOptimizer}</p>
        </div>
      </div>

      {/* Navigation — each item has its own accent color */}
      <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          const label = (t as Record<string, string>)[item.labelKey] || item.labelKey;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={cn(
                "relative flex items-center gap-3 px-3 py-3 rounded-xl text-[15px] font-medium transition-colors duration-150 group whitespace-nowrap",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-surface-hover",
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav"
                  className={cn("absolute inset-0 rounded-xl border border-border/60", item.activeBg)}
                  transition={navSpring}
                />
              )}
              <item.icon
                className={cn(
                  "w-[18px] h-[18px] relative z-10 shrink-0 transition-colors duration-150",
                  isActive ? item.color : "group-hover:text-foreground",
                )}
              />
              <span className="relative z-10 truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="mt-auto flex flex-col gap-0.5 pt-3 border-t border-border/50">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-150 whitespace-nowrap"
        >
          {theme === "dark" ? <Sun className="w-[18px] h-[18px] shrink-0 text-chart-3" /> : <Moon className="w-[18px] h-[18px] shrink-0 text-chart-5" />}
          <span className="truncate">{theme === "dark" ? (lang === "en" ? "Light Mode" : "浅色模式") : (lang === "en" ? "Dark Mode" : "深色模式")}</span>
        </button>
        <button
          onClick={() => setLang(lang === "en" ? "zh" : "en")}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors duration-150 whitespace-nowrap"
        >
          <Globe className="w-[18px] h-[18px] shrink-0 text-chart-4" />
          <span className="truncate flex items-center gap-1">
            <span className={lang === "en" ? "text-foreground font-semibold" : ""}>EN</span>
            <span className="text-border">/</span>
            <span className={lang === "zh" ? "text-foreground font-semibold" : ""}>中</span>
          </span>
        </button>
      </div>
    </aside>
  );
}
