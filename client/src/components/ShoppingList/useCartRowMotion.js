import { useLayoutEffect, useRef } from "react";

const reducedMotion = "(prefers-reduced-motion: reduce)";

export default function useCartRowMotion(items, listRef) {
  const pendingMoves = useRef(new Map());
  const rowAnimations = useRef(new WeakMap());

  function captureCartMove(itemId) {
    const row = document.getElementById(`shopping-item-${itemId}`);
    const category = row?.closest(".shopping-list-category");
    if (!category || !listRef.current?.contains(category)) return;

    const pending = pendingMoves.current.get(category);
    if (pending) {
      pending.cartRows.add(row);
      return;
    }

    const focusedElement = category.contains(document.activeElement)
      ? document.activeElement
      : null;
    const rowPositions = new Map();

    // Read each row's visual position while React still shows the previous order.
    if (!window.matchMedia(reducedMotion).matches) {
      const categoryTop = category.getBoundingClientRect().top;
      for (const itemRow of category.querySelectorAll(":scope > .item")) {
        rowPositions.set(itemRow, itemRow.getBoundingClientRect().top - categoryTop);
      }
    }

    pendingMoves.current.set(category, {
      cartRows: new Set([row]),
      focusedElement,
      rowPositions,
    });
  }

  useLayoutEffect(() => {
    const moves = pendingMoves.current;
    if (!moves.size) return;

    const animate = !window.matchMedia(reducedMotion).matches;
    for (const [category, { cartRows, focusedElement, rowPositions }] of moves) {
      if (focusedElement?.isConnected && document.activeElement === document.body) {
        focusedElement.focus({ preventScroll: true });
      }

      // A second toggle can arrive mid-animation. Retarget from what was visible.
      for (const row of rowPositions.keys()) rowAnimations.current.get(row)?.cancel();
      if (!animate || !category.isConnected || !rowPositions.size) continue;

      const style = getComputedStyle(category);
      const cssDuration = style.getPropertyValue("--notebook-motion-reorder").trim();
      const duration = Number.parseFloat(cssDuration) * (cssDuration.endsWith("ms") ? 1 : 1000);
      const easing = style.getPropertyValue("--notebook-motion-reorder-ease").trim();
      const categoryTop = category.getBoundingClientRect().top;
      const offsets = [];

      for (const [row, previousTop] of rowPositions) {
        if (row.parentElement !== category) continue;

        const offset = previousTop - (row.getBoundingClientRect().top - categoryTop);
        if (Math.abs(offset) >= 1) offsets.push([row, offset]);
      }

      // The DOM is already sorted. Offset each row back to its old spot, then slide to zero.
      for (const [row, offset] of offsets) {
        const layer = cartRows.has(row) ? { zIndex: 2 } : {};
        const animation = row.animate(
          [{ translate: `0 ${offset}px`, ...layer }, { translate: "0 0", ...layer }],
          { duration, easing }
        );
        rowAnimations.current.set(row, animation);
      }
    }

    moves.clear();
  }, [items]);

  return captureCartMove;
}
