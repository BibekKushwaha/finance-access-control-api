const { Router } = require('express');
const dashboardController = require('./dashboard.controller');
const auth = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');

const router = Router();

// All dashboard routes require authentication
router.use(auth);

// Summary and recent activity: accessible to all authenticated users
router.get('/summary', dashboardController.getSummary);
router.get('/recent-activity', dashboardController.getRecentActivity);

// Category summary and trends: analyst and admin only
router.get('/category-summary', authorize('admin', 'analyst'), dashboardController.getCategorySummary);
router.get('/trends', authorize('admin', 'analyst'), dashboardController.getTrends);
router.get('/weekly-trends', authorize('admin', 'analyst'), dashboardController.getWeeklyTrends);

module.exports = router;

