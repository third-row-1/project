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

export async function fadeOutNotebookEntries(entries, { stagger = false } = {}) {
    if (!entries.length || prefersReducedMotion()) return;

    const timing = readNotebookTiming(entries[0], "--notebook-motion-standard", "--notebook-motion-ease");
    // Keep long checkouts brief by fitting their starting times into the same window.
    const delayStep = stagger
        ? Math.min(timing.duration / 2, timing.duration * 4 / Math.max(entries.length - 1, 1))
        : 0;

    await Promise.allSettled(entries.map((entry, index) => {
        entry.inert = true;
        return entry.animate(
            [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .97 }],
            { ...timing, delay: delayStep * index, fill: "forwards" }
        ).finished;
    }));
}
