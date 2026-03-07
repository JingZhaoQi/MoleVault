import { useState, useCallback } from "react";

export function useConfirm() {
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState<{
    action: () => void;
    title: string;
    description: string;
  } | null>(null);

  const confirm = useCallback(
    (title: string, description: string, action: () => void) => {
      setPending({ action, title, description });
      setIsOpen(true);
    },
    [],
  );

  const onConfirm = useCallback(() => {
    pending?.action();
    setIsOpen(false);
    setPending(null);
  }, [pending]);

  const onCancel = useCallback(() => {
    setIsOpen(false);
    setPending(null);
  }, []);

  return {
    isOpen,
    title: pending?.title ?? "",
    description: pending?.description ?? "",
    confirm,
    onConfirm,
    onCancel,
  };
}
