const router = require('express').Router();
const controller = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { idParam } = require('../middleware/validate');

// Applied once to the whole router, so a new admin route cannot be added
// without protection by mistake.
router.use(authenticate, authorize('admin'));

router.get('/users', controller.listUsers);
router.delete('/users/:id', idParam, controller.deleteUser);
router.delete('/listings/:id', idParam, controller.deleteListing);

module.exports = router;
