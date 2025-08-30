import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { initDb } from './db.js';
import customers from './routes/customers.js';
import addresses from './routes/addresses.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

initDb();

app.get('/', (req, res)=> res.json({ ok: true }));

app.use('/api/customers', customers);
app.use('/api/addresses', addresses);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});
