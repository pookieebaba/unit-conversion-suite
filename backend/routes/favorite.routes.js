/**
 * routes/favorite.routes.js
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const favoriteController = require('../controllers/favorite.controller');
const validate           = require('../middleware/validate.middleware');
const { protect }        = require('../middleware/auth.middleware');

router.use(protect); // All favorite routes require login

router.get   ('/',    favoriteController.getFavorites);
router.delete('/:id', favoriteController.deleteFavorite);

router.post(
  '/',
  [
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('fromUnit').trim().notEmpty().withMessage('fromUnit is required'),
    body('toUnit')  .trim().notEmpty().withMessage('toUnit is required'),
  ],
  validate,
  favoriteController.addFavorite
);

module.exports = router;
