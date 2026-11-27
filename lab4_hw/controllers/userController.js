const User = require('../models/User');
const HttpError = require('../utils/httpError');

// PUT /api/v1/users/me - only fullName, age, gender; email and type cannot be changed here
async function updateMe(req, res) {
  const { fullName, age, gender } = req.body || {};
  const updates = {};
  if (fullName !== undefined) updates.fullName = fullName;
  if (age !== undefined && age !== null && age !== '') updates.age = age;
  if (gender !== undefined) updates.gender = gender;

  const user = await User.findByIdAndUpdate(req.user.id, updates, { returnDocument: 'after', runValidators: true });
  if (!user) throw new HttpError(404, 'User not found.');
  res.json({ success: true, message: 'Profile updated.', data: user });
}

// POST /api/v1/users/me/avatar - the user id comes from the token, so users can only change their own avatar
async function updateAvatar(req, res) {
  if (!req.file) throw new HttpError(400, 'Please choose an image file!');

  const user = await User.findByIdAndUpdate(req.user.id, { avatarUrl: `/uploads/${req.file.filename}` }, { returnDocument: 'after' });
  if (!user) throw new HttpError(404, 'User not found.');
  res.json({ success: true, message: 'Avatar updated.', data: user });
}

module.exports = { updateMe, updateAvatar };
