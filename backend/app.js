const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Statyczne serwowanie zdjęć
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


mongoose.connect(process.env.MONGODB_URI, {
})
.then(() => console.log('Baza MongoDB działa ✅'))
.catch(err => console.error('MongoDB ❌:', err));


// Routing API
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/vehicles', require('./routes/vehicles'));
app.use('/api/v1/bookings', require('./routes/bookings'));
app.use('/api/v1/pricing-rules', require('./routes/pricingRules'));
app.use('/api/v1/users', require('./routes/users'));

module.exports = app;
