/**
 * Create financial_records table with soft delete support.
 */
exports.up = function (knex) {
  return knex.schema.createTable('financial_records', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.decimal('amount', 12, 2).notNullable();
    table.enu('type', ['income', 'expense']).notNullable();
    table.string('category', 100).notNullable();
    table.date('date').notNullable();
    table.text('description');
    table.timestamp('deleted_at').nullable();
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('financial_records');
};
