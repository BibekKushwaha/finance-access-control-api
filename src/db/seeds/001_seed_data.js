const bcrypt = require('bcryptjs');

/**
 * Seed roles, users, and sample financial records.
 */
exports.seed = async function (knex) {
  // Clean existing data in reverse dependency order
  await knex('financial_records').del();
  await knex('users').del();
  await knex('roles').del();

  // ── Roles ──────────────────────────────────────────────────────────

  const [adminRole, analystRole, viewerRole] = await knex('roles')
    .insert([
      { name: 'admin', description: 'Full management access to all resources' },
      { name: 'analyst', description: 'Can view records and access analytics/insights' },
      { name: 'viewer', description: 'Can only view dashboard summary data' },
    ])
    .returning('*');

  // ── Users ──────────────────────────────────────────────────────────

  const passwordHash = await bcrypt.hash('password123', 12);

  const [adminUser] = await knex('users')
    .insert([
      {
        name: 'Admin User',
        email: 'admin@zorvyn.com',
        password_hash: passwordHash,
        role_id: adminRole.id,
        is_active: true,
      },
      {
        name: 'Analyst User',
        email: 'analyst@zorvyn.com',
        password_hash: passwordHash,
        role_id: analystRole.id,
        is_active: true,
      },
      {
        name: 'Viewer User',
        email: 'viewer@zorvyn.com',
        password_hash: passwordHash,
        role_id: viewerRole.id,
        is_active: true,
      },
    ])
    .returning('*');

  // ── Financial Records ──────────────────────────────────────────────

  const categories = ['Salary', 'Freelance', 'Investments', 'Rent', 'Groceries', 'Utilities', 'Transport', 'Entertainment', 'Healthcare', 'Education'];

  const records = [
    // Income records
    { amount: 75000, type: 'income', category: 'Salary', date: '2026-01-01', description: 'January salary' },
    { amount: 75000, type: 'income', category: 'Salary', date: '2026-02-01', description: 'February salary' },
    { amount: 75000, type: 'income', category: 'Salary', date: '2026-03-01', description: 'March salary' },
    { amount: 15000, type: 'income', category: 'Freelance', date: '2026-01-15', description: 'Web development project' },
    { amount: 8000, type: 'income', category: 'Freelance', date: '2026-02-20', description: 'API integration work' },
    { amount: 5000, type: 'income', category: 'Investments', date: '2026-01-10', description: 'Dividend payout' },
    { amount: 12000, type: 'income', category: 'Investments', date: '2026-03-15', description: 'Stock sale profits' },

    // Expense records
    { amount: 25000, type: 'expense', category: 'Rent', date: '2026-01-05', description: 'Monthly rent payment' },
    { amount: 25000, type: 'expense', category: 'Rent', date: '2026-02-05', description: 'Monthly rent payment' },
    { amount: 25000, type: 'expense', category: 'Rent', date: '2026-03-05', description: 'Monthly rent payment' },
    { amount: 8500, type: 'expense', category: 'Groceries', date: '2026-01-08', description: 'Monthly groceries' },
    { amount: 9200, type: 'expense', category: 'Groceries', date: '2026-02-10', description: 'Monthly groceries' },
    { amount: 7800, type: 'expense', category: 'Groceries', date: '2026-03-12', description: 'Monthly groceries' },
    { amount: 3500, type: 'expense', category: 'Utilities', date: '2026-01-15', description: 'Electricity and water' },
    { amount: 3200, type: 'expense', category: 'Utilities', date: '2026-02-15', description: 'Electricity and water' },
    { amount: 4000, type: 'expense', category: 'Transport', date: '2026-01-20', description: 'Monthly transit pass and fuel' },
    { amount: 3800, type: 'expense', category: 'Transport', date: '2026-02-22', description: 'Monthly transit pass and fuel' },
    { amount: 5000, type: 'expense', category: 'Entertainment', date: '2026-01-25', description: 'Movies, dining out' },
    { amount: 2500, type: 'expense', category: 'Healthcare', date: '2026-02-28', description: 'Medical checkup' },
    { amount: 15000, type: 'expense', category: 'Education', date: '2026-03-10', description: 'Online course subscription' },
  ];

  await knex('financial_records').insert(
    records.map((r) => ({
      ...r,
      user_id: adminUser.id,
    }))
  );
};
