const mongoose = require('mongoose');

const householdSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    members: [
      {
        _id: false,
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        role: {
          type: String,
          enum: ['child', 'adult'],
          required: true,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Household', householdSchema, 'households');