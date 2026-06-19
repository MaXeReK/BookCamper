const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Rejestracja
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Podaj email i hasło' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Ten adres email jest już wykorzystywany' });
    }

    const { phoneNumber } = req.body;
    const user = new User({
      email,
      password_hash: password,
      firstName,
      lastName,
      phoneNumber,
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Logowanie
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Podaj email i hasło' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Nieprawidłowy email lub hasło' });
    }

    const isValidPass = await bcrypt.compare(password, user.password_hash);
    if (!isValidPass) {
      return res.status(401).json({ error: 'Nieprawidłowy email lub hasło' });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Błąd serwera.' });
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId).select("-password_hash");

    if (!user) {
      return res.status(404).json({ error: "Użytkownik nie znaleziony" });
    }

    res.json({
      id: user._id,
      email: user.email,
      firstName: user.firstName || 'Użytkownik',
      lastName: user.lastName || '',
      role: user.role,
      phoneNumber: user.phoneNumber || '',
      isVerified: user.isVerified
    });
  } catch (err) {
    res.status(500).json({ error: 'Błąd serwera: ' + err.message });
  }
});

// Edycja profilu
router.patch('/me', authMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, phoneNumber, currentPassword, newPassword } = req.body || {};

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'Użytkownik nie znaleziony' });

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Podaj aktualne hasło, aby je zmienić' });
      }
      const valid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Aktualne hasło jest nieprawidłowe' });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ error: 'Nowe hasło musi mieć co najmniej 8 znaków' });
      }
      user.password_hash = newPassword;
    }

    await user.save();

    res.json({
      id: user._id,
      email: user.email,
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      phoneNumber: user.phoneNumber || '',
      role: user.role,
      isVerified: user.isVerified,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
