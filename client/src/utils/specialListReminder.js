const REMINDER_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getUpcomingSpecialListDays(scheduledDate) {
    if (!scheduledDate) return null;

    const today = new Date();
    const target = new Date(scheduledDate);

    if (Number.isNaN(target.getTime())) return null;

    const year = today.getFullYear();
    const month = target.getUTCMonth();
    const day = target.getUTCDate();

    const todayDay = Date.UTC(
        year,
        today.getMonth(),
        today.getDate()
    );

    for (const targetYear of [year, year + 1]) {
        const lastDayOfMonth = new Date(
            Date.UTC(targetYear, month + 1, 0)
        ).getUTCDate();

        const adjustedDay = Math.min(day, lastDayOfMonth);

        const targetDay = Date.UTC(
            targetYear,
            month,
            adjustedDay
        );

        const daysUntil = (targetDay - todayDay) / MS_PER_DAY;

        if (daysUntil >= 0 && daysUntil <= REMINDER_DAYS) {
            return daysUntil;
        }
    }

    return null;
}

export function isUpcomingSpecialList(scheduledDate) {
    return getUpcomingSpecialListDays(scheduledDate) !== null;
}