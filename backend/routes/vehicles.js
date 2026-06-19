const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const upload = require('../middleware/upload');

const UPLOADS_DIR = path.join(__dirname, '../uploads/vehicles');

function deleteFile(filename) {
  try { fs.unlinkSync(path.join(UPLOADS_DIR, filename)); } catch { /* plik mógł być już usunięty */ }
}

// GET /api/v1/vehicles/all - panel admina
router.get('/all', auth, requireAdmin, async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ isAvailable: -1, brand: 1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/vehicles
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let vehicles = await Vehicle.find({ isAvailable: true });

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (!isNaN(start) && !isNaN(end) && start < end) {
        const busyBookings = await Booking.find({
          status: { $in: ['confirmed', 'completed'] },
          startDate: { $lt: end },
          endDate: { $gt: start },
        }).select('vehicleId');

        const busyIds = new Set(busyBookings.map(b => b.vehicleId.toString()));
        vehicles = vehicles.filter(v => !busyIds.has(v._id.toString()));
      }
    }
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/vehicles/:id/availability
router.get('/:id/availability', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).select('_id');
    if (!vehicle) return res.status(404).json({ error: 'Pojazd nie istnieje' });

    const bookings = await Booking.find({
      vehicleId: req.params.id,
      status: { $in: ['confirmed', 'completed'] },
      endDate: { $gt: new Date() },
    }).select('startDate endDate -_id');

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/vehicles/:id
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Pojazd nie istnieje' });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/vehicles
router.post('/', auth, requireAdmin, async (req, res) => {
  try {
    const { brand, pricePerDay } = req.body;
    if (!brand || pricePerDay == null) {
      return res.status(400).json({ error: 'Marka i cena za dzień są wymagane' });
    }
    const vehicle = new Vehicle(req.body);
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/vehicles/:id
router.patch('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!vehicle) return res.status(404).json({ error: 'Pojazd nie istnieje' });
    res.json(vehicle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/v1/vehicles/:id
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Pojazd nie istnieje' });
    vehicle.images.forEach(img => deleteFile(path.basename(img)));
    res.json({ message: 'Pojazd usunięty' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/vehicles/:id/images - upload (max 8)
router.post('/:id/images', auth, requireAdmin, upload.array('images', 8), async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      req.files?.forEach(f => deleteFile(f.filename));
      return res.status(404).json({ error: 'Pojazd nie istnieje' });
    }

    if (vehicle.images.length + req.files.length > 8) {
      req.files.forEach(f => deleteFile(f.filename));
      return res.status(400).json({ error: `Pojazd może mieć maksymalnie 8 zdjęć (aktualnie: ${vehicle.images.length})` });
    }

    const newPaths = req.files.map(f => `/uploads/vehicles/${f.filename}`);
    vehicle.images = [...vehicle.images, ...newPaths];
    await vehicle.save();
    res.json(vehicle);
  } catch (err) {
    req.files?.forEach(f => deleteFile(f.filename));
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/v1/vehicles/:id/images
router.delete('/:id/images', auth, requireAdmin, async (req, res) => {
  try {
    const { imagePath } = req.body;
    if (!imagePath) return res.status(400).json({ error: 'Brak imagePath' });

    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Pojazd nie istnieje' });

    vehicle.images = vehicle.images.filter(img => img !== imagePath);
    await vehicle.save();

    deleteFile(path.basename(imagePath));
    res.json(vehicle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
