import express from 'express';
import accountsRouter    from './routes/accounts.js';
import transactionRouter from './routes/transaction.js';
import logsRouter        from './routes/logs.js';

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());

// Simple request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/', (_req, res) =>
  res.json({
    message: '🏦 Transaction Rollback API',
    endpoints: {
      health:    'GET  /health',
      accounts:  'GET  /accounts',
      create:    'POST /accounts   { name, balance }',
      transfer:  'POST /transfer   { fromId, toId, amount }',
      logs:      'GET  /logs',
    },
  })
);

app.use('/accounts', accountsRouter);
app.use('/transfer', transactionRouter);
app.use('/logs',     logsRouter);

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('API error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

export default app;
