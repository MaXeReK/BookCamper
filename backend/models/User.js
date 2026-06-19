const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({ 
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },  // wykorzystano bcrypt do hashów.
    firstName: String,
    lastName: String,
    phoneNumber: String,
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    isVerified: { type: Boolean, default: false }, 
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});
    
userSchema.pre('save', async function() {
    if (this.isModified('password_hash')) {
        this.password_hash = await bcrypt.hash(this.password_hash, 12);
    }
});

module.exports = mongoose.model('User', userSchema);