const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const PricingRule = require('../models/PricingRule');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { calcPricingForRange } = require('../utils/pricing');

const router = express.Router();

// Sprawdza czy istnieje potwierdzona rezerwacja nakładająca się na podany zakres dat
const getOverlappingBooking = async (vehicleId, start, end, excludeBookingId = null) => {
  const query = {
    vehicleId,
    status: { $in: ['confirmed', 'completed'] },
    startDate: { $lt: end },
    endDate: { $gt: start }
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return Booking.findOne(query);
};

// Pobiera reguły nakładające się na zakres i oblicza mnożnik na dobę
const getPricingForRange = async (start, end, vehicleId = null) => {
  const vehicleFilter = vehicleId
    ? { $or: [{ vehicleId: null }, { vehicleId: { $exists: false } }, { vehicleId }] }
    : { $or: [{ vehicleId: null }, { vehicleId: { $exists: false } }] };

  const rules = await PricingRule.find({
    startDate: { $lt: end },
    endDate: { $gte: start },
    ...vehicleFilter,
  });

  const { effectiveMultiplier, appliedRules } = calcPricingForRange(start, end, rules);

  const primaryRule = appliedRules.length > 0
    ? appliedRules.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))[0]
    : null;

  return {
    appliedMultiplier: Math.round(effectiveMultiplier * 10_000) / 10_000,
    primaryRuleId: primaryRule?._id ?? null,
    primaryRuleSnapshot: primaryRule
      ? { name: primaryRule.name, type: primaryRule.type, multiplier: primaryRule.multiplier, startDate: primaryRule.startDate, endDate: primaryRule.endDate }
      : null,
  };
};

const calculateDays = (start, end) => {
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
};

// POST /api/v1/bookings/guest - rezerwacja dla gościa bez konta
router.post('/guest', auth, requireAdmin, async (req, res) => {
  try {
    const {
      vehicleId, startDate, endDate,
      guestFirstName, guestLastName, guestEmail, guestPhone,
      paymentStatus = 'pending', status = 'confirmed',
    } = req.body || {};

    if (!vehicleId || !startDate || !endDate) {
      return res.status(400).json({ error: 'vehicleId, startDate i endDate są wymagane' });
    }
    if (!guestEmail && !guestPhone) {
      return res.status(400).json({ error: 'Podaj email lub telefon gościa' });
    }
    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ error: 'Nieprawidłowe vehicleId' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start) || isNaN(end) || start >= end) {
      return res.status(400).json({ error: 'Nieprawidłowy zakres dat' });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: 'Pojazd nie istnieje' });

    const days = calculateDays(start, end);
    if (vehicle.minRentalDays && days < vehicle.minRentalDays) {
      return res.status(400).json({ error: `Minimalna liczba dni wynajmu to ${vehicle.minRentalDays}` });
    }

    const overlap = await getOverlappingBooking(vehicleId, start, end);
    if (overlap) return res.status(409).json({ error: 'Termin zajęty' });

    const { appliedMultiplier: calcMultiplier, primaryRuleId, primaryRuleSnapshot } = await getPricingForRange(start, end, vehicleId);

    const {
      appliedPricePerDay: priceOverride,
      appliedMultiplier: multOverride,
      totalPrice: totalOverride,
    } = req.body || {};

    const finalPricePerDay = priceOverride != null ? Number(priceOverride) : vehicle.pricePerDay;
    const finalMultiplier = multOverride != null ? Number(multOverride) : calcMultiplier;
    const finalTotal = totalOverride != null ? Number(totalOverride) : finalPricePerDay * finalMultiplier * days;

    const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    const allowedPayments = ['pending', 'paid_cash', 'paid_transfer', 'failed'];

    const booking = new Booking({
      userId: null,
      guestFirstName: guestFirstName || null,
      guestLastName: guestLastName || null,
      guestEmail: guestEmail || null,
      guestPhone: guestPhone || null,
      vehicleId,
      startDate: start,
      endDate: end,
      appliedPricePerDay: finalPricePerDay,
      appliedMultiplier: finalMultiplier,
      totalPrice: finalTotal,
      pricingRuleId: primaryRuleId,
      appliedPricingRule: primaryRuleSnapshot,
      status: allowedStatuses.includes(status) ? status : 'confirmed',
      paymentStatus: allowedPayments.includes(paymentStatus) ? paymentStatus : 'pending',
    });

    await booking.save();
    const created = await Booking.findById(booking._id).populate('vehicleId', 'brand model pricePerDay');
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/v1/bookings/me
router.get('/me', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.userId })
      .populate('vehicleId', 'brand model pricePerDay')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/bookings
router.get('/', auth, requireAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'email firstName lastName')
      .populate('vehicleId', 'brand model pricePerDay')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/bookings/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'email firstName lastName')
      .populate('vehicleId', 'brand model pricePerDay');

    if (!booking) {
      return res.status(404).json({ error: 'Nie znaleziono rezerwacji' });
    }

    const isOwner = booking.userId._id.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Brak dostępu' });
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/bookings
router.post('/', auth, async (req, res) => {
  try {
    const { vehicleId, startDate, endDate } = req.body || {};

    if (!vehicleId || !startDate || !endDate) {
      return res.status(400).json({
        error: 'vehicleId, startDate i endDate są wymagane'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ error: 'Nieprawidłowe vehicleId' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: 'Nieprawidłowy format daty' });
    }

    if (start >= end) {
      return res.status(400).json({
        error: 'Data końcowa musi być późniejsza niż początkowa'
      });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ error: 'Pojazd nie istnieje' });
    }

    const days = calculateDays(start, end);

    if (vehicle.minRentalDays && days < vehicle.minRentalDays) {
      return res.status(400).json({
        error: `Minimalna liczba dni wynajmu to ${vehicle.minRentalDays}`
      });
    }

    const overlap = await getOverlappingBooking(vehicleId, start, end);
    if (overlap) {
      return res.status(409).json({
        error: 'Termin zajęty'
      });
    }

    const { appliedMultiplier, primaryRuleId, primaryRuleSnapshot } = await getPricingForRange(start, end, vehicleId);
    const appliedPricePerDay = vehicle.pricePerDay;
    const totalPrice = appliedPricePerDay * appliedMultiplier * days;

    const booking = new Booking({
      userId: req.user.userId,
      vehicleId,
      startDate: start,
      endDate: end,
      appliedPricePerDay,
      appliedMultiplier,
      totalPrice,
      pricingRuleId: primaryRuleId,
      appliedPricingRule: primaryRuleSnapshot,
      status: 'pending',
      paymentStatus: 'pending'
    });

    await booking.save();

    const createdBooking = await Booking.findById(booking._id)
      .populate('vehicleId', 'brand model pricePerDay')
      .populate('pricingRuleId');

    res.status(201).json(createdBooking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/bookings/:id/cancel
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const { cancelationReason } = req.body || {};

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Nie znaleziono rezerwacji' });
    }

    const isOwner = booking.userId?.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Brak dostępu' });
    }

    if (['cancelled', 'completed'].includes(booking.status)) {
      return res.status(400).json({ error: 'Nie można złożyć prośby o anulowanie tej rezerwacji' });
    }

    if (booking.cancellationRequested) {
      return res.status(400).json({ error: 'Prośba o anulowanie została już wysłana' });
    }

    booking.cancellationRequested = true;
    if (cancelationReason) booking.cancelationReason = cancelationReason;
    booking.updatedAt = new Date();

    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/bookings/:id
router.patch('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const {
      startDate, endDate,
      paymentStatus, cancelationReason,
      appliedPricePerDay, appliedMultiplier, totalPrice,
    } = req.body || {};

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Nie znaleziono rezerwacji' });
    }

    let start = booking.startDate;
    let end = booking.endDate;

    if (startDate) start = new Date(startDate);
    if (endDate) end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: 'Nieprawidłowy format daty' });
    }
    if (start >= end) {
      return res.status(400).json({ error: 'Data końcowa musi być późniejsza niż początkowa' });
    }

    if (startDate || endDate) {
      const overlap = await getOverlappingBooking(booking.vehicleId, start, end, booking._id);
      if (overlap) {
        return res.status(409).json({ error: 'Termin zajęty przez inną rezerwację' });
      }
      booking.startDate = start;
      booking.endDate = end;
    }

    const newPricePerDay = appliedPricePerDay != null ? Number(appliedPricePerDay) : booking.appliedPricePerDay;
    const newMultiplier = appliedMultiplier != null ? Number(appliedMultiplier) : booking.appliedMultiplier;

    if (appliedPricePerDay != null) booking.appliedPricePerDay = newPricePerDay;
    if (appliedMultiplier != null) booking.appliedMultiplier = newMultiplier;

    if (totalPrice != null) {
      // Admin ustawił cenę ręcznie - nie przeliczamy automatycznie
      booking.totalPrice = Number(totalPrice);
    } else if (startDate || endDate || appliedPricePerDay != null || appliedMultiplier != null) {
      // Daty lub składniki ceny się zmieniły - przelicz na nowo
      const days = calculateDays(start, end);
      booking.totalPrice = newPricePerDay * newMultiplier * days;
    }

    if (paymentStatus) {
      const allowed = ['pending', 'paid_cash', 'paid_transfer', 'failed'];
      if (!allowed.includes(paymentStatus)) {
        return res.status(400).json({ error: 'Nieprawidłowy status płatności' });
      }
      booking.paymentStatus = paymentStatus;
    }

    if (cancelationReason !== undefined) {
      booking.cancelationReason = cancelationReason;
    }

    if (typeof req.body.cancellationRequested === 'boolean') {
      booking.cancellationRequested = req.body.cancellationRequested;
    }

    booking.updatedAt = new Date();
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate('userId', 'email firstName lastName')
      .populate('vehicleId', 'brand model pricePerDay');

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/bookings/:id/status
router.patch('/:id/status', auth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};

    const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Nieprawidłowy status'
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Nie znaleziono rezerwacji' });
    }

    if (status === 'completed' && booking.endDate > new Date()) {
      return res.status(400).json({ error: 'Nie można zakończyć rezerwacji przed upływem daty końcowej' });
    }

    booking.status = status;
    if (status === 'cancelled') booking.cancellationRequested = false;
    booking.updatedAt = new Date();

    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
