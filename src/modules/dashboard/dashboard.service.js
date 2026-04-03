const db = require('../../db');

/**
 * Get overall financial summary: total income, expenses, net balance.
 */
const getSummary = async () => {
  const result = await db('financial_records')
    .whereNull('deleted_at')
    .select(
      db.raw("COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income"),
      db.raw("COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses"),
      db.raw('COUNT(*) as total_records')
    )
    .first();

  return {
    totalIncome: parseFloat(result.total_income),
    totalExpenses: parseFloat(result.total_expenses),
    netBalance: parseFloat(result.total_income) - parseFloat(result.total_expenses),
    totalRecords: parseInt(result.total_records),
  };
};

/**
 * Get category-wise breakdown of income and expenses.
 */
const getCategorySummary = async () => {
  const results = await db('financial_records')
    .whereNull('deleted_at')
    .select(
      'category',
      'type',
      db.raw('SUM(amount) as total'),
      db.raw('COUNT(*) as count')
    )
    .groupBy('category', 'type')
    .orderBy('total', 'desc');

  // Group by category
  const categories = {};
  results.forEach((row) => {
    if (!categories[row.category]) {
      categories[row.category] = {
        category: row.category,
        income: 0,
        expense: 0,
        incomeCount: 0,
        expenseCount: 0,
      };
    }
    if (row.type === 'income') {
      categories[row.category].income = parseFloat(row.total);
      categories[row.category].incomeCount = parseInt(row.count);
    } else {
      categories[row.category].expense = parseFloat(row.total);
      categories[row.category].expenseCount = parseInt(row.count);
    }
  });

  return Object.values(categories).map((cat) => ({
    ...cat,
    net: cat.income - cat.expense,
  }));
};

/**
 * Get monthly income/expense trends for the last 12 months.
 */
const getTrends = async () => {
  const results = await db('financial_records')
    .whereNull('deleted_at')
    .where('date', '>=', db.raw("CURRENT_DATE - INTERVAL '12 months'"))
    .select(
      db.raw("TO_CHAR(date, 'YYYY-MM') as month"),
      'type',
      db.raw('SUM(amount) as total'),
      db.raw('COUNT(*) as count')
    )
    .groupBy('month', 'type')
    .orderBy('month', 'asc');

  // Group by month
  const months = {};
  results.forEach((row) => {
    if (!months[row.month]) {
      months[row.month] = { month: row.month, income: 0, expense: 0 };
    }
    if (row.type === 'income') {
      months[row.month].income = parseFloat(row.total);
    } else {
      months[row.month].expense = parseFloat(row.total);
    }
  });

  return Object.values(months).map((m) => ({
    ...m,
    net: m.income - m.expense,
  }));
};

/**
 * Get 10 most recent financial records.
 */
const getRecentActivity = async (limit = 10) => {
  const records = await db('financial_records')
    .whereNull('deleted_at')
    .select('id', 'amount', 'type', 'category', 'date', 'description', 'created_at')
    .orderBy('date', 'desc')
    .orderBy('created_at', 'desc')
    .limit(limit);

  return records;
};

/**
 * Get weekly income/expense trends for the last 8 weeks.
 */
const getWeeklyTrends = async () => {
  const results = await db('financial_records')
    .whereNull('deleted_at')
    .where('date', '>=', db.raw("CURRENT_DATE - INTERVAL '8 weeks'"))
    .select(
      db.raw("TO_CHAR(date, 'IYYY-IW') as week"),
      'type',
      db.raw('SUM(amount) as total'),
      db.raw('COUNT(*) as count')
    )
    .groupBy('week', 'type')
    .orderBy('week', 'asc');

  // Group by week
  const weeks = {};
  results.forEach((row) => {
    if (!weeks[row.week]) {
      weeks[row.week] = { week: row.week, income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    }
    if (row.type === 'income') {
      weeks[row.week].income = parseFloat(row.total);
      weeks[row.week].incomeCount = parseInt(row.count);
    } else {
      weeks[row.week].expense = parseFloat(row.total);
      weeks[row.week].expenseCount = parseInt(row.count);
    }
  });

  return Object.values(weeks).map((w) => ({
    ...w,
    net: w.income - w.expense,
  }));
};

module.exports = { getSummary, getCategorySummary, getTrends, getWeeklyTrends, getRecentActivity };
