const ApiError = require('../utils/ApiError');

/**
 * Middleware to validate request data against a Joi schema.
 * @param {Object} schema - Joi schema (e.g., Joi.object({ body: Joi.object(...) }))
 */
const validate = (schema) => (req, res, next) => {
  const validSchema = {};
  
  if (schema.body) validSchema.body = schema.body;
  if (schema.query) validSchema.query = schema.query;
  if (schema.params) validSchema.params = schema.params;

  const object = {};
  if (schema.body) object.body = req.body;
  if (schema.query) object.query = req.query;
  if (schema.params) object.params = req.params;

  const { value, error } = schema.validate(object, { abortEarly: false, allowUnknown: true });

  if (error) {
    const errorMessage = error.details.map((details) => details.message).join(', ');
    return next(new ApiError(400, errorMessage, error.details));
  }

  // Assign validated values back to request
  Object.assign(req, value);
  return next();
};

module.exports = { validate };
