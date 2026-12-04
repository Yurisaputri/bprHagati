const path = require('node:path')

require('dotenv').config({
  path: path.join(__dirname, '.env'),
})

const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  connectionTimeoutMillis: 5000,
})

pool.on('error', (error) => {
  console.error('Koneksi database bermasalah:', error.message)
})

module.exports = pool