const mongoose = require('mongoose');
const { Schema } = mongoose;

const householdSchema = new Schema({
  name: { type: String, required: true, trim: true },
  users: {
    type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    default: [],
  },
  dateAccountCreated: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Household', householdSchema, 'households');