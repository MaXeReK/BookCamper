const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const PricingRule = require('../models/PricingRule');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { calcPricingForRange } = require('../utils/pricing');

router.get('/', async (req, res) => {
  try {
    const rules = await PricingRule
      .find()
      .populate('vehicleId', 'brand model')
      .sort({ priority: -1, startDate: 1 });
    res.json(rules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return res.status(400).json({ error: 'Nieprawidłowe id' });
  try {
    const rule = await PricingRule.findById(req.params.id).populate('vehicleId', 'brand model');
    if (!rule) return res.status(404).json({ error: 'Nie znaleziono reguły cenowej' });
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, requireAdmin, async (req, res) => {
  try {
    const { name, type, startDate, endDate, multiplier, priority, vehicleId } = req.body;

    if (!name || !type || !startDate || !endDate || multiplier == null) {
      return res.status(400).json({ error: 'Brak wymaganych pól' });
    }
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ error: 'Data rozpoczęcia nie może być późniejsza niż data zakończenia' });
    }

    const rule = new PricingRule({
      name, type, startDate, endDate, multiplier,
      priority: priority ?? 0,
      vehicleId: vehicleId || null,
    });

    await rule.save();
    const created = await PricingRule.findById(rule._id).populate('vehicleId', 'brand model');
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id', auth, requireAdmin, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return res.status(400).json({ error: 'Nieprawidłowe id' });
  try {
    const update = { ...req.body };
    if ('vehicleId' in update && !update.vehicleId) update.vehicleId = null;

    if (update.startDate && update.endDate && new Date(update.startDate) > new Date(update.endDate)) {
      return res.status(400).json({ error: 'Data rozpoczęcia nie może być późniejsza niż data zakończenia' });
    }

    const updated = await PricingRule.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    ).populate('vehicleId', 'brand model');

    if (!updated) return res.status(404).json({ error: 'Nie znaleziono reguły cenowej' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', auth, requireAdmin, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id))
    return res.status(400).json({ error: 'Nieprawidłowe id' });
  try {
    const deleted = await PricingRule.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Nie znaleziono reguły cenowej' });
    res.json({ message: 'Reguła cenowa usunięta' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Podgląd ceny przed złożeniem rezerwacji - zwraca uśredniony mnożnik dla zakresu dat
router.post('/calculate', async (req, res) => {
  try {
    const { startDate, endDate, vehicleId } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Wymagany jest zakres dat' });
    }

    const start = new Date(startDate + 'T00:00:00.000Z');
    const end = new Date(endDate + 'T00:00:00.000Z');

    if (isNaN(start) || isNaN(end) || end <= start) {
      return res.status(400).json({ error: 'Nieprawidłowy zakres dat' });
    }

    const vehicleFilter = vehicleId
      ? { $or: [{ vehicleId: null }, { vehicleId }] }
      : { vehicleId: null };

    const rules = await PricingRule.find({
      startDate: { $lt: end },
      endDate: { $gte: start },
      ...vehicleFilter,
    });

    const { effectiveMultiplier, appliedRules } = calcPricingForRange(start, end, rules);
    const multiplier = Math.round(effectiveMultiplier * 10_000) / 10_000;

    res.json({
      multiplier,
      appliedRules: appliedRules.map(r => ({
        name: r.name, type: r.type, multiplier: r.multiplier, priority: r.priority,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
