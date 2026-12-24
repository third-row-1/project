const purchaseHistory = require('../models/purchaseHistory.model.js');
const ShoppingList = require('../models/shoppingList.model.js');

// חישוב חציון
function median(array) {
    if (!array || array.length === 0) {
        throw new Error('Cannot calculate median of an empty array');
    }
    const sorted = [...array].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 0) {
        return (sorted[middle - 1] + sorted[middle]) / 2;
    }
    return sorted[middle];
}

// חישוב קצב צריכה חדש: previousQuantity/(currentDate-previousDate) והוספה למערך consumptionRate.
function CalculationOfANewConsumptionRate(product, currentDate) {
    const previousQuantity = product.previousQuantity;
    const previousDate = product.previousDate;
    const day = (currentDate - previousDate) / (1000 * 60 * 60 * 24);
    if (day <= 0) {
        throw new Error('Invalid time interval');
    }
    const consumptionRate = previousQuantity / day;
    return consumptionRate;
}

// חישוב מרווח זמן חדש: currentDate-previousDate והוספה למערך timeIntervals.
function CalculatingANewTimeInterval(product, currentDate) {
    const previousDate = product.previousDate;
    const timeInterval = (currentDate - previousDate) / (1000 * 60 * 60 * 24);
    if (timeInterval <= 0) {
        throw new Error('Invalid time interval');
    }
    return timeInterval;
}

// חישוב ועדכון quantityToPropose: חציון של המערך consumptionRate כפול חציון של המערך timeIntervals.
function CalculationAndUpdateOfQuantityToPropose(product) {
    const consumptionRate = product.consumptionRate;
    const timeIntervals = product.timeIntervals;
    const medianConsumptionRate = median(consumptionRate);
    const medianTimeIntervals = median(timeIntervals);
    const quantityToPropose = medianConsumptionRate * medianTimeIntervals;
    return quantityToPropose;
}

// חישוב ועדכון dateToPropose: חציון של המערך timeIntervals + currentDate.
function CalculationAndUpdateOfDateToPropose(product, currentDate) {
    const timeIntervals = product.timeIntervals;
    const medianTimeIntervals = median(timeIntervals);
    const dateToPropose = new Date(currentDate.getTime() + medianTimeIntervals * 1000 * 60 * 60 * 24);
    return dateToPropose;
}

// עדכון השדות previousQuantity, previousDate.
async function UpdateOfPreviousQuantityAndPreviousDate(product, currentDate, session,) {
    const shoppingList = await ShoppingList.findOne({
        householdId: product._id.householdId,
        type: 'current_week',
        'items.productId': product._id.productId
    }).session(session);

    if (!shoppingList) {
        throw new Error('Shopping list not found');
    }

    const item = shoppingList.items.find(
        item =>
            item.productId.equals(product._id.productId) &&
            item.statuses?.at(-1) === 'in_cart'
    );
    if (!item) { throw new Error('Product not found in cart') }
    product.previousQuantity = QuantityConversion(item)
    product.previousDate = currentDate;
    product.previousUnit = {
        name: item.unit.name,
        value: item.unit.value
    };

    product.previousPackageSize = item.packageSize
        ? {
            name: item.packageSize.name,
            value: item.packageSize.value
        }
        : null;
}

// המרת כמויות
function QuantityConversion(item) {
    const quantity = item.quantity || 1
    const unit = item.unit?.value || 1
    const packageSize = item.packageSize?.value || 1
    return quantity * unit * packageSize
}

// הפעלת הפונקציות
async function updatePurchaseHistory({ productId, householdId, currentDate = new Date(), session }) {
    // const currentDate = new Date();
    const product = await purchaseHistory.findOne({
        '_id.productId': productId,
        '_id.householdId': householdId
    }).session(session);
    if (!product) {
        const newProduct = new purchaseHistory({
            _id: {
                productId: productId,
                householdId: householdId
            }
        });
        await UpdateOfPreviousQuantityAndPreviousDate(
            newProduct,
            currentDate,
            session
        );
        await newProduct.save({ session });
        return newProduct;
    }

    // חישוב קצב צריכה חדש:
    const consumptionRate = CalculationOfANewConsumptionRate(product, currentDate)
    product.consumptionRate.push(consumptionRate);

    // חישוב מרווח זמן חדש:
    const timeInterval = CalculatingANewTimeInterval(product, currentDate)
    product.timeIntervals.push(timeInterval);

    // חישוב ועדכון quantityToPropose:
    const quantityToPropose = CalculationAndUpdateOfQuantityToPropose(product)
    product.quantityToPropose = quantityToPropose;

    // חישוב ועדכון dateToPropose:
    const dateToPropose = CalculationAndUpdateOfDateToPropose(product, currentDate)
    product.dateToPropose = dateToPropose;
    // איפוס סימון הטיפול בעקבות חישוב תחזית חדשה
    product.lastSuggestionProcessedAt = null;

    // עדכון השדות previousQuantity, previousDate.
    await UpdateOfPreviousQuantityAndPreviousDate(product, currentDate, session)

    await product.save({ session })
    return product;
}

module.exports = { updatePurchaseHistory };