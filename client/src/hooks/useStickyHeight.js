import { useLayoutEffect } from "react";

export default function useStickyHeight(ref, property, contentsSelector, enabled = true) {
  useLayoutEffect(() => {
    if (!enabled) return;
    const element = ref.current;
    if (!element) return;

    // On small screens the toolbar uses display: contents and only its search sticks.
    const contents = contentsSelector && element.querySelector(contentsSelector);
    const root = document.documentElement;

    function update() {
      const height = element.getBoundingClientRect().height || contents?.getBoundingClientRect().height || 0;
      root.style.setProperty(property, `${Math.ceil(height)}px`);
    }

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element, { box: "border-box" });
    if (contents) observer.observe(contents, { box: "border-box" });

    return () => {
      observer.disconnect();
      root.style.removeProperty(property);
    };
  }, [ref, property, contentsSelector, enabled]);
}
