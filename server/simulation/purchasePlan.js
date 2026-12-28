const { DateTime } = require('luxon');
const profiles = require('./consumptionProfiles.js');

const TIME_ZONE = 'Asia/Jerusalem';
const SIMULATION_WEEKS = 12;

// Shopping days relative to Sunday
const SHOPPING_DAYS = [0];

function getSimulationStartDate() {
    const today = DateTime.now().setZone(TIME_ZONE);

    const currentWeekStart = today
        .minus({ days: today.weekday % 7 })
        .startOf('day');

    return currentWeekStart
        .minus({ weeks: SIMULATION_WEEKS })
        .toJSDate();
}

function createPurchasePlan(startDate) {
    const start = DateTime.fromJSDate(startDate, {
        zone: TIME_ZONE
    }).startOf('day');

    // Reproducible random values
    let seed = 188;

    function randomInt([min, max]) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;

        return min + Math.floor(
            (seed / 4294967296) * (max - min + 1)
        );
    }

    // Initialize consumption state
    const states = profiles.map(profile => ({
        ...profile,
        nextPurchaseDate: start.plus({
            days: profile.initialDelayDays
        })
    }));

    const plan = [];

    for (let week = 0; week < SIMULATION_WEEKS; week++) {

        const weekStart = start.plus({ weeks: week });

        for (const day of SHOPPING_DAYS) {

            const purchaseDate = weekStart
                .plus({ days: day })
                .set({
                    hour: 10,
                    minute: 0,
                    second: 0,
                    millisecond: 0
                });

            const products = [];

            for (const state of states) {

                if (state.nextPurchaseDate <= purchaseDate) {

                    products.push({
                        name: state.name,
                        quantity: randomInt(state.quantities),
                        unit: state.unit,
                        packageSize: state.packageSize
                    });

                    // Calculate when the product is needed again
                    state.nextPurchaseDate = purchaseDate
                        .plus({
                            days: randomInt(state.intervalDays)
                        })
                        .startOf('day');
                }
            }

            if (products.length > 0) {
                plan.push({
                    week: week + 1,
                    purchaseDate: purchaseDate.toJSDate(),
                    products
                });
            }
        }
    }

    return plan;
}

// Preview the purchase plan
if (require.main === module) {

    const plan = createPurchasePlan(
        getSimulationStartDate()
    );

    for (const purchase of plan) {

        const date = DateTime
            .fromJSDate(purchase.purchaseDate, {
                zone: TIME_ZONE
            })
            .toFormat('dd.MM.yyyy');

        console.log(`Week ${purchase.week} - ${date}`);

        for (const product of purchase.products) {
            console.log(
                `  ${product.name}: ${product.quantity}`
            );
        }
    }

    console.log('Total purchases:', plan.length);
}

module.exports = {
    getSimulationStartDate,
    createPurchasePlan
};