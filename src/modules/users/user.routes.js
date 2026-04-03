const Joi = require('joi');
const { Router } = require('express');
const userController = require('./user.controller');
const auth = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');

const router = Router();

const listSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
};

const createSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().min(6).max(128).required(),
    roleName: Joi.string().valid('admin', 'analyst', 'viewer').required(),
    isActive: Joi.boolean().default(true),
  }),
};

const paramsSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required(),
  }),
};

const updateSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required(),
  }),
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100),
    email: Joi.string().email().lowercase().trim(),
    password: Joi.string().min(6).max(128),
    roleName: Joi.string().valid('admin', 'analyst', 'viewer'),
    isActive: Joi.boolean(),
  }).min(1),
};

// All user management routes require admin role
router.use(auth, authorize('admin'));

router.post('/', validate(createSchema), userController.createUser);
router.get('/', validate(listSchema), userController.listUsers);
router.get('/:id', validate(paramsSchema), userController.getUser);
router.put('/:id', validate(updateSchema), userController.updateUser);
router.delete('/:id', validate(paramsSchema), userController.deleteUser);

module.exports = router;
