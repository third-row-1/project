// נקודת חיבור לפונקציה שאחראית על העברת הרשימה לאלגוריתם.
// נקראת אחרי כל החלפה של הרשימה של שבוע שעבר ע"י קבלה (type: 'previous_week').
//
// listId, householdId: מזהים של הרשימה של שבוע שעבר שהוחלפה.

async function onWeeklyListUpdated({ householdId, listId }) { // eslint-disable-line no-unused-vars
  // TODO: קריאה לפונקציית החישוב/האלגוריתם
}

module.exports = { onWeeklyListUpdated };