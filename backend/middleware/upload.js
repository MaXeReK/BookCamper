const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

// Konfiguracja multer do przesyłania zdjęć
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads/vehicles'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomBytes(16).toString('hex')}${ext}`); // unikalna nazwa pliku
  },
});

// Filtry plików, aby tylko dodawać poniższe formaty
const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Dozwolone formaty: JPEG, PNG, WebP'), false);
  }
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB na plik
});
