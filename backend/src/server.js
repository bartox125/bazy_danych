const express = require('express');
const app = express()
const PORT = process.env.PORT
const pool = require('./db')

app.use(express.json())

app.get("/api/health", async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ backend: 'OK', database: 'OK' })
  } catch (err) {
    console.error('Błąd bazy:', err.message)
    res.status(503).json({ backend: 'OK', database: 'BŁĄD' })
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend działa na porcie ${PORT}`);
});
