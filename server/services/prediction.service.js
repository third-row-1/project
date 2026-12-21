const purchaseHistory = require('../models/purchaseHistory.model.js');
const ShoppingList = require('../models/shoppingList.model.js');

// חישוב קצב צריכה חדש: previousQuantity/(currentDate-previousDate) והוספה למערך consumptionRate.
function CalculationOfANewConsumptionRate() {
    const previousQuantity = purchaseHistory.previousQuantity;
    const currentDate = new Date();
    const previousDate = purchaseHistory.previousDate;
    const consumptionRate = previousQuantity / (currentDate - previousDate);
    purchaseHistory.consumptionRate.push(consumptionRate);
    return consumptionRate;
}

// חישוב מרווח זמן חדש: currentDate-previousDate והוספה למערך timeIntervals.
function CalculatingANewTimeInterval(){
    const currentDate = new Date();
    const previousDate = purchaseHistory.previousDate;
    const timeInterval = currentDate - previousDate;
    purchaseHistory.timeIntervals.push(timeInterval);
    return timeInterval;
}

// חישוב ועדכון quantityToPropose: חציון של המערך consumptionRate כפול חציון של המערך timeIntervals.
function CalculationAndUpdateOfQuantityToPropose() {
    const consumptionRate = purchaseHistory.consumptionRate;
    const timeIntervals = purchaseHistory.timeIntervals;
    const medianConsumptionRate = median(consumptionRate);
    const medianTimeIntervals = median(timeIntervals);
    const quantityToPropose = medianConsumptionRate * medianTimeIntervals;
    purchaseHistory.quantityToPropose = quantityToPropose;
}

// חישוב ועדכון dateToPropose: חציון של המערך timeIntervals + currentDate.
function CalculationAndUpdateOfDateToPropose() {
    const timeIntervals = purchaseHistory.timeIntervals;
    const medianTimeIntervals = median(timeIntervals);
    const currentDate = new Date();
    const dateToPropose = new Date(currentDate.getTime() + medianTimeIntervals);
    purchaseHistory.dateToPropose = dateToPropose;
}

// עדכון השדות previousQuantity, previousDate.
function UpdateOfPreviousQuantityAndPreviousDate() {
    const currentDate = new Date();
    purchaseHistory.previousQuantity = ShoppingList.quantity;
    purchaseHistory.previousDate = currentDate;
}