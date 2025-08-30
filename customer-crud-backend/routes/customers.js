import express from 'express';
import { db } from '../db.js';

const router = express.Router();

function validateCustomer(body) {
  const errors = [];
  if (!body.first_name) errors.push('first_name required');
  if (!body.last_name) errors.push('last_name required');
  if (!body.phone) errors.push('phone required');
  return errors;
}

// Create
router.post('/', (req, res, next) => {
  const errors = validateCustomer(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const { first_name, last_name, phone, email } = req.body;
  const sql = `INSERT INTO customers (first_name, last_name, phone, email) VALUES (?,?,?,?)`;
  db.run(sql, [first_name, last_name, phone, email || null], function(err) {
    if (err) return next(err);
    res.status(201).json({ id: this.lastID, message: 'Customer created' });
  });
});

// Read by id (with addresses)
router.get('/:id', (req, res, next) => {
  const id = req.params.id;
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) return next(err);
    if (!customer) return res.status(404).json({ error: 'Not found' });
    db.all('SELECT * FROM addresses WHERE customer_id = ?', [id], (err2, addresses) => {
      if (err2) return next(err2);
      res.json({ ...customer, addresses });
    });
  });
});

// Update
router.put('/:id', (req, res, next) => {
  const id = req.params.id;
  const { first_name, last_name, phone, email } = req.body;
  const sql = `UPDATE customers SET first_name=?, last_name=?, phone=?, email=? WHERE id=?`;
  db.run(sql, [first_name, last_name, phone, email || null, id], function(err) {
    if (err) return next(err);
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Customer updated' });
  });
});

// Delete (block if has addresses > 0)
router.delete('/:id', (req, res, next) => {
  const id = req.params.id;
  db.get('SELECT COUNT(*) as cnt FROM addresses WHERE customer_id = ?', [id], (err, row) => {
    if (err) return next(err);
    if (row.cnt > 0) return res.status(400).json({ error: 'Cannot delete: linked addresses exist' });
    db.run('DELETE FROM customers WHERE id=?', [id], function(err2){
      if (err2) return next(err2);
      if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
      res.json({ message: 'Customer deleted' });
    });
  });
});

// List with filters + paging + sorting
router.get('/', (req, res, next) => {
  const { search='', city='', state='', pincode='', page='1', limit='10', sort='id:asc', onlyOne='' } = req.query;
  let [sortField='id', sortDir='asc'] = sort.split(':');
  const allowedSortFields = ['id', 'first_name', 'last_name'];
  if (!allowedSortFields.includes(sortField)) sortField = 'id';
  sortDir = (sortDir && sortDir.toLowerCase() === 'desc') ? 'DESC' : 'ASC';
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const where = [];
  const params = [];

  if (search) {
    where.push('(first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR email LIKE ?)');
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }
  if (city) {
    where.push('id IN (SELECT customer_id FROM addresses WHERE city LIKE ?)');
    params.push(`%${city}%`);
  }
  if (state) {
    where.push('id IN (SELECT customer_id FROM addresses WHERE state LIKE ?)');
    params.push(`%${state}%`);
  }
  if (pincode) {
    where.push('id IN (SELECT customer_id FROM addresses WHERE pincode LIKE ?)');
    params.push(`%${pincode}%`);
  }
  if (onlyOne) {
    where.push('has_only_one_address = ?');
    params.push(onlyOne === 'true' ? 1 : 0);
  }

  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const orderSql = `ORDER BY ${sortField} ${sortDir}`;
  const sql = `SELECT * FROM customers ${whereSql} ${orderSql} LIMIT ? OFFSET ?`;
  const countSql = `SELECT COUNT(*) as total FROM customers ${whereSql}`;

  db.get(countSql, params, (err, totalRow) => {
    if (err) return next(err);
    db.all(sql, params.concat([parseInt(limit), offset]), (err2, rows) => {
      if (err2) return next(err2);
      res.json({ data: rows, total: totalRow.total, page: parseInt(page), limit: parseInt(limit) });
    });
  });
});

// Customers with multiple addresses
router.get('/_with/multiple-addresses', (req, res, next) => {
  const sql = `
    SELECT c.id, c.first_name, c.last_name, COUNT(a.id) as address_count
    FROM customers c
    JOIN addresses a ON a.customer_id = c.id
    GROUP BY c.id
    HAVING COUNT(a.id) > 1
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return next(err);
    res.json(rows);
  });
});

// Set only-one-address flag (validate count)
router.patch('/:id/only-one', (req, res, next) => {
  const id = req.params.id;
  db.get('SELECT COUNT(*) as cnt FROM addresses WHERE customer_id = ?', [id], (err, row) => {
    if (err) return next(err);
    const value = row.cnt === 1 ? 1 : 0;
    db.run('UPDATE customers SET has_only_one_address = ? WHERE id = ?', [value, id], function(err2){
      if (err2) return next(err2);
      if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
      res.json({ message: 'Flag updated', has_only_one_address: value });
    });
  });
});

export default router;
