const router = require('express').Router();
const categories = require('../controllers/categoryController');
const { authenticate, requireAdmin } = require('../middlewares/auth');

router.use(authenticate); // any logged-in user can read
router.get('/', categories.list);
router.post('/', requireAdmin, categories.create);
router.put('/:id', requireAdmin, categories.update);
router.delete('/:id', requireAdmin, categories.remove);

module.exports = router;
