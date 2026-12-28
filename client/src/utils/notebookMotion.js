export function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function readNotebookTiming(element, durationName, easingName) {
    const style = getComputedStyle(element);
    const time = style.getPropertyValue(durationName).trim();

    return {
        duration: Number.parseFloat(time) * (time.endsWith("ms") ? 1 : 1000),
        easing: style.getPropertyValue(easingName).trim(),
    };
}

export async function fadeOutNotebookEntries(entries) {
    if (!entries.length || prefersReducedMotion()) return;

    const timing = readNotebookTiming(entries[0], "--notebook-motion-standard", "--notebook-motion-ease");
    await Promise.allSettled(entries.map((entry) => {
        entry.inert = true;
        return entry.animate(
            [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .97 }],
            { ...timing, fill: "forwards" }
        ).finished;
    }));
}
