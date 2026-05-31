/**
 * routes/history.routes.js
 */

const express = require('express');
const router  = express.Router();

const historyController = require('../controllers/history.controller');
const { protect }       = require('../middleware/auth.middleware');

router.use(protect); // All history routes require login

router.get   ('/',    historyController.getHistory);
router.delete('/',    historyController.clearHistory);
router.delete('/:id', historyController.deleteHistoryRecord);

module.exports = router;
