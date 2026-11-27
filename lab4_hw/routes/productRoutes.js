const router = require('express').Router();
const products = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middlewares/auth');

router.use(authenticate); // any logged-in user can read
router.get('/', products.list);
router.post('/', requireAdmin, products.create);
router.put('/:id', requireAdmin, products.update);
router.delete('/:id', requireAdmin, products.remove);

module.exports = router;
