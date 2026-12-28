const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);

require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database.js');

const User = require('../models/user.model.js');
const Household = require('../models/household.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const PurchaseHistory = require('../models/purchaseHistory.model.js');
const HouseholdInvitation = require('../models/householdInvitation.model.js');
const PasswordReset = require('../models/passwordReset.model.js');
const Product = require('../models/product.model.js');

async function resetDemo() {
    // Safety checks
    if (process.env.MONGODB_DB_NAME !== 'smart_shopping_demo') {
        throw new Error('Demo database only');
    }

    if (!process.argv.includes('--confirm')) {
        throw new Error('Reset requires --confirm');
    }

    await connectDatabase();

    if (mongoose.connection.name !== 'smart_shopping_demo') {
        throw new Error('Connected to the wrong database');
    }

    const productsBefore = await Product.countDocuments();

    const result = await mongoose.connection.transaction(
        async (session) => {

            // Find demo user
            const user = await User.findOne({
                email: 'demo.admin@example.test'
            }).session(session);

            if (!user) {
                return null;
            }

            // Find households belonging to the demo user
            const households = await Household.find({
                users: user._id
            }).session(session);

            // Make sure this is the original demo household
            if (
                households.length !== 1 ||
                households[0].name !== 'משפחת לוי' ||
                households[0].users.length !== 1 ||
                user.householdList.length !== 1 ||
                String(user.householdList[0].householdId) !==
                    String(households[0]._id) ||
                user.householdList[0].role !== 'admin'
            ) {
                throw new Error('Unexpected demo household structure');
            }

            const householdId = households[0]._id;

            const otherMember = await User.exists({
                _id: { $ne: user._id },
                'householdList.householdId': String(householdId)
            }).session(session);

            if (otherMember) {
                throw new Error('Another user belongs to this household');
            }

            // Delete purchase history
            const historyResult = await PurchaseHistory.deleteMany(
                { '_id.householdId': householdId },
                { session }
            );

            // Delete shopping lists
            const listsResult = await ShoppingList.deleteMany(
                { householdId },
                { session }
            );

            // Delete household invitations
            await HouseholdInvitation.deleteMany(
                { householdId },
                { session }
            );

            // Delete password reset records
            await PasswordReset.deleteMany(
                { userId: user._id },
                { session }
            );

            // Delete household
            await Household.deleteOne(
                { _id: householdId },
                { session }
            );

            // Delete user
            await User.deleteOne(
                { _id: user._id },
                { session }
            );

            return {
                deletedPurchaseHistory: historyResult.deletedCount,
                deletedShoppingLists: listsResult.deletedCount
            };
        }
    );

    if (result) {
        console.log('Deleted purchase history:', result.deletedPurchaseHistory);
        console.log('Deleted shopping lists:', result.deletedShoppingLists);
        console.log('Demo household deleted');
        console.log('Demo user deleted');
    } else {
        console.log('Demo user does not exist');
    }

    const productsAfter = await Product.countDocuments();

    console.log('Products before reset:', productsBefore);
    console.log('Products after reset:', productsAfter);
    console.log('Demo reset completed');
}

resetDemo()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());