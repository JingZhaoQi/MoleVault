import { cn } from "@/lib/cn";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "danger" | "primary";
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  variant = "danger",
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onCancel}
      />
      {/* Dialog */}
      <div className="glass-card relative z-10 w-full max-w-md animate-[fadeSlideIn_0.2s_ease-out]">
        <h3 className="mb-2 text-lg font-semibold text-[var(--color-text)]">
          {title}
        </h3>
        <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
          {description}
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="focus-ring rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)]"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={cn(
              "focus-ring rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors",
              variant === "danger"
                ? "bg-[var(--color-error)] hover:bg-[#d4573f]"
                : "bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)]",
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
