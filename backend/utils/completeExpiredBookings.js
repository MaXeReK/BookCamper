const Booking = require('../models/Booking');

async function completeExpiredBookings() {
  try {
    const result = await Booking.updateMany(
      { status: 'confirmed', endDate: { $lte: new Date() } },
      { $set: { status: 'completed', updatedAt: new Date() } }
    );
    if (result.modifiedCount > 0) {
      console.log(`[scheduler] Auto-zakończono ${result.modifiedCount} rezerwacji`);
    }
  } catch (err) {
    console.error('[scheduler] Błąd auto-zakończania rezerwacji:', err.message);
  }
}

// Funkcja jest uruchamiana co 5 minut żeby zamknąć otwarte rezerwacje
function startBookingCompletionScheduler(intervalMs = 5 * 60 * 1000) {
  completeExpiredBookings();
  setInterval(completeExpiredBookings, intervalMs);
}

module.exports = { startBookingCompletionScheduler };
