const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionTimeoutMillis: 3000
})

// bez tego zerwane połączenie z bazą wyłączy cały backend
pool.on('error', (err) => console.error('Błąd bazy:', err.message))

module.exports = pool