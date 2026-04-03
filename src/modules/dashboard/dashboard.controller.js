const catchAsync = require('../../utils/catchAsync');
const dashboardService = require('./dashboard.service');

/**
 * GET /api/dashboard/summary
 */
const getSummary = catchAsync(async (req, res) => {
  const summary = await dashboardService.getSummary();

  res.status(200).json({
    success: true,
    data: summary,
  });
});

/**
 * GET /api/dashboard/category-summary
 */
const getCategorySummary = catchAsync(async (req, res) => {
  const categories = await dashboardService.getCategorySummary();

  res.status(200).json({
    success: true,
    data: categories,
  });
});

/**
 * GET /api/dashboard/trends
 */
const getTrends = catchAsync(async (req, res) => {
  const trends = await dashboardService.getTrends();

  res.status(200).json({
    success: true,
    data: trends,
  });
});

/**
 * GET /api/dashboard/recent-activity
 */
const getRecentActivity = catchAsync(async (req, res) => {
  const activity = await dashboardService.getRecentActivity();

  res.status(200).json({
    success: true,
    data: activity,
  });
});

/**
 * GET /api/dashboard/weekly-trends
 */
const getWeeklyTrends = catchAsync(async (req, res) => {
  const trends = await dashboardService.getWeeklyTrends();

  res.status(200).json({
    success: true,
    data: trends,
  });
});

module.exports = { getSummary, getCategorySummary, getTrends, getWeeklyTrends, getRecentActivity };
