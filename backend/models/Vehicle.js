const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    brand: { type: String, required: true },
    model: String,
    year: Number,
    seats: Number,
    pricePerDay: { type: Number, required: true, min: 0 },
    minRentalDays: { type: Number, default: 1, min: 1 },
    deposit: { type: Number, default: 0, min: 0 },
    technicalReviewDate: Date,
    amenities: [String],
    images: [String],
    isAvailable: { type: Boolean, default: true }, 
    shortDescription: { type: String, maxlength: 200 },
    description: { type: String, maxlength: 2000 },
})

module.exports = mongoose.model('Vehicle', vehicleSchema);
