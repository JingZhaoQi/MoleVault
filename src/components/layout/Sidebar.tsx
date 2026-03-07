import {
  Activity,
  HardDrive,
  Trash2,
  PackageX,
  Gauge,
  FolderX,
  Download,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { useAppStore, type Page } from "@/stores/appStore";
import { cn } from "@/lib/cn";

const navItems: { page: Page; icon: typeof Activity; label: string }[] = [
  { page: "status", icon: Activity, label: "Status" },
  { page: "analyze", icon: HardDrive, label: "Analyze" },
  { page: "clean", icon: Trash2, label: "Clean" },
  { page: "uninstall", icon: PackageX, label: "Uninstall" },
  { page: "optimize", icon: Gauge, label: "Optimize" },
  { page: "purge", icon: FolderX, label: "Purge" },
  { page: "installer", icon: Download, label: "Installer" },
];

export function Sidebar() {
  const { currentPage, setPage, sidebarExpanded, toggleSidebar } =
    useAppStore();

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-[var(--color-border)] bg-[var(--glass-bg)] backdrop-blur-[24px] transition-all duration-300",
        sidebarExpanded ? "w-[220px]" : "w-16",
      )}
    >
      {/* Header */}
      <div className="flex h-14 items-center gap-2 border-b border-[var(--color-border)] px-4">
        {sidebarExpanded && (
          <span className="text-lg font-semibold text-[var(--color-primary)]">
            MoleVault
          </span>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            "ml-auto rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] focus-ring",
            !sidebarExpanded && "mx-auto",
          )}
        >
          {sidebarExpanded ? (
            <PanelLeftClose size={18} />
          ) : (
            <PanelLeft size={18} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 p-2">
        {navItems.map(({ page, icon: Icon, label }) => {
          const isActive = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => setPage(page)}
              className={cn(
                "focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[var(--color-primary)] text-white shadow-md"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]",
                !sidebarExpanded && "justify-center px-0",
              )}
            >
              <Icon size={20} />
              {sidebarExpanded && <span>{label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--color-border)] p-3">
        {sidebarExpanded && (
          <p className="text-center text-xs text-[var(--color-text-muted)]">
            v0.1.0
          </p>
        )}
      </div>
    </aside>
  );
}
