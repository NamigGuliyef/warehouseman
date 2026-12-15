import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  MONGODB_URI: Joi.string().required(),
  JWT_SECRET_KEY: Joi.string().min(6).required(),
  JWT_EXPIRES_IN: Joi.string().default('4h'),
  PORT: Joi.number().default(8095),
  ADMIN_PASSWORD: Joi.string().min(6).allow('').optional(),
  GEMINI_API_KEY: Joi.string().allow('').optional(),
});
