const catchAsync = require('../../utils/catchAsync');
const recordService = require('./record.service');

/**
 * POST /api/records
 */
const createRecord = catchAsync(async (req, res) => {
  const record = await recordService.createRecord(req.user.id, req.body);

  res.status(201).json({
    success: true,
    message: 'Financial record created successfully',
    data: record,
  });
});

/**
 * GET /api/records
 */
const listRecords = catchAsync(async (req, res) => {
  const result = await recordService.listRecords(req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * GET /api/records/:id
 */
const getRecord = catchAsync(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);

  res.status(200).json({
    success: true,
    data: record,
  });
});

/**
 * PUT /api/records/:id
 */
const updateRecord = catchAsync(async (req, res) => {
  const record = await recordService.updateRecord(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Financial record updated successfully',
    data: record,
  });
});

/**
 * DELETE /api/records/:id
 */
const deleteRecord = catchAsync(async (req, res) => {
  const result = await recordService.deleteRecord(req.params.id);

  res.status(200).json({
    success: true,
    ...result,
  });
});

module.exports = { createRecord, listRecords, getRecord, updateRecord, deleteRecord };
