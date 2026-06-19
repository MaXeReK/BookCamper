const mongoose = require('mongoose');

const pricingRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['SEASON', 'HOLIDAY', 'DISCOUNT'], required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  multiplier: { type: Number, required: true, min: 0 },
  priority: { type: Number, default: 0 },
  // null - reguła na wszystkie pojazdy, vehicleId - tylko na dany pojazd. Wykorzystywane tylko do DISCOUNT.
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', default: null },
}, { timestamps: true });

module.exports = mongoose.model('PricingRule', pricingRuleSchema);
