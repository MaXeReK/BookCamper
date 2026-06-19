const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// GET /api/v1/users
router.get('/', auth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password_hash')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/users/:id
router.get('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password_hash');
    if (!user) return res.status(404).json({ error: 'Użytkownik nie istnieje' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/users
router.post('/', auth, requireAdmin, async (req, res) => {
  try {
    const { email, password, firstName, lastName, phoneNumber, role, isVerified } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email i hasło są wymagane' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Użytkownik o tym emailu już istnieje' });
    }

    const user = new User({
      email,
      password_hash: password,
      firstName,
      lastName,
      phoneNumber,
      role: role || 'user',
      isVerified: isVerified ?? false,
    });

    await user.save();

    const created = await User.findById(user._id).select('-password_hash');
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/users/:id
router.patch('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const { firstName, lastName, phoneNumber, email, role, isVerified, password } = req.body || {};

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Użytkownik nie istnieje' });

    // Blokada przed usunięciem sobie roli przez Admina
    if (req.params.id === req.user.userId && role && role !== 'admin') {
      return res.status(400).json({ error: 'Nie możesz zmienić własnej roli' });
    }

    if (email && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(409).json({ error: 'Ten email jest już zajęty' });
      user.email = email;
    }

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
    if (role !== undefined) user.role = role;
    if (isVerified !== undefined) user.isVerified = isVerified;

    if (password) {
      user.password_hash = password; // nadpisanie hasha - plain text jest hashowany w modelu przez pre-save hook
    }

    user.updatedAt = new Date();
    await user.save();

    const updated = await User.findById(user._id).select('-password_hash');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/v1/users/:id
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    if (req.params.id === req.user.userId) {
      return res.status(400).json({ error: 'Nie możesz usunąć własnego konta' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'Użytkownik nie istnieje' });

    res.json({ message: 'Użytkownik usunięty' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
