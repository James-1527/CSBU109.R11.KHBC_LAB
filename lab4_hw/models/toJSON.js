// Shared toJSON options: expose `id` instead of `_id`, drop `__v` and never send passwordHash
module.exports = {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.passwordHash;
    return ret;
  },
};
