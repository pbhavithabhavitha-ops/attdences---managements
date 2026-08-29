const Joi = require('joi');

const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().required().trim(),
    email: Joi.string().email().required().lowercase(),
    phone: Joi.string().optional(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('admin', 'faculty', 'student').default('student')
  })
});

const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required().lowercase(),
    password: Joi.string().required()
  })
});

module.exports = {
  registerSchema,
  loginSchema
};
