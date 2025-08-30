import express from 'express';
import { db } from '../db.js';

const router = express.Router();

function validateAddress(body) {
  const errors = [];
  if (!body.line1) errors.push('line1 required');
  if (!body.city) errors.push('city required');
  if (!body.state) errors.push('state required');
  if (!body.pincode) errors.push('pincode required');
  return errors;
}

// List addresses for a customer
router.get('/customer/:customerId', (req, res, next) => {
  const { customerId } = req.params;
  db.all('SELECT * FROM addresses WHERE customer_id = ?', [customerId], (err, rows) => {
    if (err) return next(err);
    res.json(rows);
  });
});

// Create address for a customer
router.post('/customer/:customerId', (req, res, next) => {
  const { customerId } = req.params;
  const errors = validateAddress(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const { line1, line2='', city, state, pincode, country='India' } = req.body;
  const sql = `INSERT INTO addresses (customer_id, line1, line2, city, state, pincode, country) VALUES (?,?,?,?,?,?,?)`;
  db.run(sql, [customerId, line1, line2, city, state, pincode, country], function(err){
    if (err) return next(err);
    res.status(201).json({ id: this.lastID, message: 'Address added' });
  });
});

// Update address
router.put('/:id', (req, res, next) => {
  const id = req.params.id;
  const { line1, line2='', city, state, pincode, country='India', is_active=1 } = req.body;
  const errors = validateAddress({ line1, city, state, pincode });
  if (errors.length) return res.status(400).json({ errors });
  const sql = `UPDATE addresses SET line1=?, line2=?, city=?, state=?, pincode=?, country=?, is_active=? WHERE id=?`;
  db.run(sql, [line1, line2, city, state, pincode, country, is_active ? 1 : 0, id], function(err){
    if (err) return next(err);
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Address updated' });
  });
});

// Delete address
router.delete('/:id', (req, res, next) => {
  const id = req.params.id;
  db.run('DELETE FROM addresses WHERE id=?', [id], function(err){
    if (err) return next(err);
    if (this.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Address deleted' });
  });
});

export default router;
