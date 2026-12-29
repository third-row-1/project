import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion, readNotebookTiming } from "../utils/notebookMotion";

export default function useNotebookListMotion(items, containerRef, entrySelector) {
    const pendingChange = useRef(null);
    const entryAnimations = useRef(new WeakMap());

    function captureListChange(movingEntry) {
        const container = containerRef.current;
        if (!container) return;

        const pending = pendingChange.current;
        if (pending?.container === container) {
            if (movingEntry) pending.movingEntries.add(movingEntry);
            return;
        }

        const focusedElement = container.contains(document.activeElement)
            ? document.activeElement
            : null;
        const positions = new Map();

        // Read the visible order and position before React changes the list.
        if (!prefersReducedMotion()) {
            const frame = container.getBoundingClientRect();
            for (const entry of container.querySelectorAll(entrySelector)) {
                const { left, top } = entry.getBoundingClientRect();
                positions.set(entry, { x: left - frame.left, y: top - frame.top });
            }
        }

        pendingChange.current = {
            container,
            focusedElement,
            positions,
            movingEntries: new Set(movingEntry ? [movingEntry] : []),
        };
    }

    useLayoutEffect(() => {
        const snapshot = pendingChange.current;
        if (!snapshot) return;
        pendingChange.current = null;

        const { container, focusedElement, positions, movingEntries } = snapshot;
        if (focusedElement?.isConnected && document.activeElement === document.body) {
            focusedElement.focus({ preventScroll: true });
        }

        // Capture can happen while a previous move is playing, so retarget it.
        for (const entry of positions.keys()) entryAnimations.current.get(entry)?.cancel();
        if (prefersReducedMotion() || !container.isConnected || !positions.size) return;

        const timing = readNotebookTiming(container, "--notebook-motion-reorder", "--notebook-motion-reorder-ease");
        const frame = container.getBoundingClientRect();
        const offsets = [];
        for (const [entry, previous] of positions) {
            if (!container.contains(entry)) continue;

            const { left, top } = entry.getBoundingClientRect();
            const x = previous.x - (left - frame.left);
            const y = previous.y - (top - frame.top);
            if (Math.abs(x) >= 1 || Math.abs(y) >= 1) offsets.push({ entry, x, y });
        }

        for (const { entry, x, y } of offsets) {
            const layer = movingEntries.has(entry) ? { zIndex: 2 } : {};
            const animation = entry.animate(
                [{ translate: `${x}px ${y}px`, ...layer }, { translate: "0 0", ...layer }],
                timing
            );
            entryAnimations.current.set(entry, animation);
        }
    }, [items]);

    return captureListChange;
}
