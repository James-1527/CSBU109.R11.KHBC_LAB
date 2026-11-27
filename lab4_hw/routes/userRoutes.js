const router = require('express').Router();
const users = require('../controllers/userController');
const { authenticate } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');

// authenticate runs first so Multer's filename() can use req.user.id
router.put('/me', authenticate, users.updateMe);
router.post('/me/avatar', authenticate, upload.single('avatar'), users.updateAvatar);

module.exports = router;
