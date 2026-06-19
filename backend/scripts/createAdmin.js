require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const ADMIN_EMAIL = 'admin@bookcamper.pl';
const ADMIN_PASSWORD = 'Admin1234!';

async function createAdmin() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Połączono z bazą:', process.env.MONGODB_URI);

  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log('Zaktualizowano rolę istniejącego użytkownika na admin:', ADMIN_EMAIL);
    } else {
      console.log('Admin już istnieje:', ADMIN_EMAIL);
    }
    await mongoose.disconnect();
    return;
  }

  const admin = new User({
    email: ADMIN_EMAIL,
    password_hash: ADMIN_PASSWORD,
    firstName: 'Admin',
    lastName: 'BookCamper',
    role: 'admin',
    isVerified: true,
  });

  await admin.save();
  console.log('Utworzono konto admina:');
  console.log('Email: ', ADMIN_EMAIL);
  console.log('Hasło: ', ADMIN_PASSWORD);
  await mongoose.disconnect();
}

createAdmin().catch(err => {
  console.error('Błąd:', err.message);
  process.exit(1);
});
