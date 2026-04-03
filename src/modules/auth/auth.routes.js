const Joi = require('joi');
const { Router } = require('express');
const authController = require('./auth.controller');
const auth = require('../../middleware/auth');
const validate = require('../../middleware/validate');

const router = Router();

const registerSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().min(6).max(128).required(),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().required(),
  }),
};

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);

// Protected: return current user profile
router.get('/me', auth, authController.getMe);

module.exports = router;
