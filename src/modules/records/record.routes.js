const Joi = require('joi');
const { Router } = require('express');
const recordController = require('./record.controller');
const auth = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');

const router = Router();

// ── Validation Schemas ───────────────────────────────────────────────

const createSchema = {
  body: Joi.object({
    amount: Joi.number().precision(2).positive().required(),
    type: Joi.string().valid('income', 'expense').required(),
    category: Joi.string().trim().max(100).required(),
    date: Joi.date().iso().required(),
    description: Joi.string().trim().max(500).allow('', null),
  }),
};

const updateSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required(),
  }),
  body: Joi.object({
    amount: Joi.number().precision(2).positive(),
    type: Joi.string().valid('income', 'expense'),
    category: Joi.string().trim().max(100),
    date: Joi.date().iso(),
    description: Joi.string().trim().max(500).allow('', null),
  }).min(1),
};

const listSchema = {
  query: Joi.object({
    type: Joi.string().valid('income', 'expense'),
    category: Joi.string().trim().max(100),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
};

const paramsSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required(),
  }),
};

// ── Routes ───────────────────────────────────────────────────────────

// All record routes require authentication
router.use(auth);

// Read access: admin and analyst
router.get('/', authorize('admin', 'analyst'), validate(listSchema), recordController.listRecords);
router.get('/:id', authorize('admin', 'analyst'), validate(paramsSchema), recordController.getRecord);

// Write access: admin only
router.post('/', authorize('admin'), validate(createSchema), recordController.createRecord);
router.put('/:id', authorize('admin'), validate(updateSchema), recordController.updateRecord);
router.delete('/:id', authorize('admin'), validate(paramsSchema), recordController.deleteRecord);

module.exports = router;
