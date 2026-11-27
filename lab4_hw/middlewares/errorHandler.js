const multer = require('multer');
const mongoose = require('mongoose');

// Every error leaves the API as JSON: { success: false, message }
module.exports = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'The file is too large (max 2 MB)!' : err.message;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body.';
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(' ');
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    // Unique index violated (email or category name)
    status = 409;
    message = `${Object.keys(err.keyValue || {}).join(', ') || 'Value'} already exists.`;
  }

  if (status === 500) {
    console.error(err);
    message = 'Internal server error';
  }
  res.status(status).json({ success: false, message });
};
