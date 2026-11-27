const mongoose = require('mongoose');
const toJSON = require('./toJSON');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: [true, 'fullName is required.'], trim: true },
  age: { type: Number, min: [1, 'age must be at least 1.'], max: [150, 'age must be at most 150.'] },
  gender: { type: String, enum: { values: ['male', 'female', 'other'], message: 'gender must be male, female or other.' }, default: 'other' },
  email: {
    type: String,
    required: [true, 'email is required.'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'A valid email is required.'],
  },
  passwordHash: { type: String, required: true },
  avatarUrl: { type: String, default: null },
  type: { type: String, enum: { values: ['normal', 'admin'], message: "type must be 'normal' or 'admin'." }, default: 'normal' },
}, { toJSON });

module.exports = mongoose.model('User', userSchema);
