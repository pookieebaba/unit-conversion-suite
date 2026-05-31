/**
 * middleware/validate.middleware.js
 * Centralised validation error handler for express-validator.
 * Use after calling check()/body() validators in routes.
 */

const { validationResult } = require('express-validator');

/**
 * Checks express-validator result.
 * If errors exist, returns 422 with the first error message.
 * Otherwise calls next() to continue to the controller.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Return only the first error to keep responses clean
    const firstError = errors.array()[0];
    return res.status(422).json({
      success : false,
      message : firstError.msg,
      field   : firstError.path,
    });
  }

  next();
};

module.exports = validate;
