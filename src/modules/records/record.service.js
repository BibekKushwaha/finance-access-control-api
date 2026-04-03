const db = require('../../db');
const ApiError = require('../../utils/ApiError');

/**
 * Create a financial record.
 */
const createRecord = async (userId, data) => {
  const [record] = await db('financial_records')
    .insert({
      user_id: userId,
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: data.date,
      description: data.description || null,
    })
    .returning('*');

  return record;
};

/**
 * List records with optional filters and pagination.
 */
const listRecords = async (filters = {}) => {
  const {
    type,
    category,
    startDate,
    endDate,
    page = 1,
    limit = 20,
  } = filters;

  const offset = (page - 1) * limit;

  let query = db('financial_records')
    .whereNull('deleted_at');

  let countQuery = db('financial_records')
    .whereNull('deleted_at');

  // Apply filters
  if (type) {
    query = query.where('type', type);
    countQuery = countQuery.where('type', type);
  }
  if (category) {
    query = query.where('category', 'ilike', `%${category}%`);
    countQuery = countQuery.where('category', 'ilike', `%${category}%`);
  }
  if (startDate) {
    query = query.where('date', '>=', startDate);
    countQuery = countQuery.where('date', '>=', startDate);
  }
  if (endDate) {
    query = query.where('date', '<=', endDate);
    countQuery = countQuery.where('date', '<=', endDate);
  }

  const [records, [{ count }]] = await Promise.all([
    query
      .select('*')
      .orderBy('date', 'desc')
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset),
    countQuery.count('id'),
  ]);

  return {
    records,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(count),
      totalPages: Math.ceil(parseInt(count) / limit),
    },
  };
};

/**
 * Get a single record by ID.
 */
const getRecordById = async (id) => {
  const record = await db('financial_records')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!record) {
    throw ApiError.notFound('Financial record not found');
  }

  return record;
};

/**
 * Update a financial record.
 */
const updateRecord = async (id, data) => {
  const record = await db('financial_records')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!record) {
    throw ApiError.notFound('Financial record not found');
  }

  const updateData = {};
  if (data.amount !== undefined) updateData.amount = data.amount;
  if (data.type) updateData.type = data.type;
  if (data.category) updateData.category = data.category;
  if (data.date) updateData.date = data.date;
  if (data.description !== undefined) updateData.description = data.description;
  updateData.updated_at = db.fn.now();

  const [updated] = await db('financial_records')
    .where({ id })
    .update(updateData)
    .returning('*');

  return updated;
};

/**
 * Soft delete a financial record.
 */
const deleteRecord = async (id) => {
  const record = await db('financial_records')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!record) {
    throw ApiError.notFound('Financial record not found');
  }

  await db('financial_records')
    .where({ id })
    .update({ deleted_at: db.fn.now() });

  return { message: 'Financial record deleted successfully' };
};

module.exports = { createRecord, listRecords, getRecordById, updateRecord, deleteRecord };
