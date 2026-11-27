const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/httpError');

// POST /api/v1/auth/register
async function register(req, res) {
  const { fullName, age, gender, email, password, type } = req.body || {};

  if (!password || String(password).length < 6) throw new HttpError(400, 'Password must be at least 6 characters.');
  if (email && (await User.exists({ email: String(email).trim().toLowerCase() }))) {
    throw new HttpError(409, 'Email is already registered.');
  }

  // Only pick known fields; the schema validates the rest (400 in errorHandler)
  const user = await User.create({
    fullName, age, gender, email, type,
    passwordHash: await bcrypt.hash(String(password), 10),
  });
  res.status(201).json({ success: true, message: 'Account created.', data: user });
}

// POST /api/v1/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) throw new HttpError(400, 'Email and password are required.');

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  // Same message for unknown email and wrong password, so attackers can't probe emails
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const token = jwt.sign({ id: user.id, type: user.type }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
  res.json({ success: true, data: { token, user } });
}

// GET /api/v1/auth/me
async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(404, 'User not found.');
  res.json({ success: true, data: user });
}

module.exports = { register, login, me };
