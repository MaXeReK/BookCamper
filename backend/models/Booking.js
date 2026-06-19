const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    guestFirstName: { type: String, default: null },
    guestLastName: { type: String, default: null },
    guestEmail: { type: String, default: null },
    guestPhone: { type: String, default: null },
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending'},
    cancelationReason: String,
    appliedPricePerDay: { type: Number },
    appliedMultiplier: { type: Number },
    totalPrice: { type: Number },
    pricingRuleId: { type: mongoose.Schema.Types.ObjectId, ref: 'PricingRule' },
    // Mechanizm snapshotów zastosowanych reguł cenowych 
    appliedPricingRule: {
      name: { type: String },
      type: { type: String },
      multiplier: { type: Number },
      startDate: { type: Date },
      endDate: { type: Date },
    },
    paymentStatus: { type: String, enum: ['pending', 'paid_cash', 'paid_transfer', 'failed'], default: 'pending' },
    cancellationRequested: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

bookingSchema.index({ vehicleId: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);