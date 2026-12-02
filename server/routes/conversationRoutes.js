const router = require('express').Router();
const { body } = require('express-validator');
const controller = require('../controllers/conversationController');
const authenticate = require('../middleware/authenticate');
const requireParticipant = require('../middleware/requireParticipant');
const { validate, textField, idParam } = require('../middleware/validate');
const { LIMITS } = require('../config/constants');

router.use(authenticate);

router.get('/', controller.listConversations);
router.post(
  '/',
  body('recipientId').isString().bail().isMongoId().withMessage('recipientId must be a valid id'),
  validate,
  controller.startConversation
);

// Pipeline order for a thread: logged in -> valid id -> participant -> (valid
// body) -> controller.
router.get('/:id/messages', idParam, requireParticipant, controller.listMessages);
router.post(
  '/:id/messages',
  idParam,
  requireParticipant,
  textField('text', { max: LIMITS.message, required: true }),
  validate,
  controller.sendMessage
);

module.exports = router;
