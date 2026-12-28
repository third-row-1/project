import { useEffect, useId, useRef, useState } from "react";

export default function useDisclosure() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutsideClick(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen]);

  function close({ restoreFocus = false } = {}) {
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
    setIsOpen(false);
  }

  function onBlur(event) {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
  }

  function onKeyDown(event) {
    if (isOpen && event.key === "Escape" && !event.defaultPrevented && !event.target.closest("dialog")) {
      event.preventDefault();
      close({ restoreFocus: true });
    }
  }

  return {
    isOpen, containerRef, triggerRef, panelId, onBlur, onKeyDown, close,
    open: () => setIsOpen(true),
    toggle: () => setIsOpen((open) => !open),
  };
}
