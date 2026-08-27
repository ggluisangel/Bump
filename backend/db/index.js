const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Obtener configuración desde variables de entorno
const connectionString = process.env.DATABASE_URL;

const poolConfig = connectionString
  ? {
      connectionString,
      ssl: process.env.DATABASE_SSL === 'true' || connectionString.includes('sslmode=require')
        ? { rejectUnauthorized: false }
        : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }
  : {
      host: process.env.PGHOST || process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.PGPORT || process.env.DB_PORT || '5432', 10),
      user: process.env.PGUSER || process.env.DB_USER || 'postgres',
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD || 'postgres',
      database: process.env.PGDATABASE || process.env.DB_NAME || 'lovvi_db',
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };

let pool = null;
let isConnected = false;

function getPool() {
  if (!pool) {
    pool = new Pool(poolConfig);

    pool.on('error', (err) => {
      console.error('⚠️ Error inesperado en el pool de PostgreSQL:', err.message);
    });
  }
  return pool;
}

// Ejecutar consulta SQL parametrizada segura
async function query(text, params) {
  const start = Date.now();
  try {
    const p = getPool();
    const res = await p.query(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development') {
      console.log('⚡ SQL Query:', { text: text.slice(0, 100), duration: `${duration}ms`, rows: res.rowCount });
    }
    return res;
  } catch (error) {
    console.error('❌ Error en consulta SQL:', error.message, 'Query:', text);
    throw error;
  }
}

// Inicializar tablas automáticamente si no existen
async function initializeSchema() {
  try {
    const p = getPool();
    const client = await p.connect();
    isConnected = true;
    console.log('✅ Conexión establecida con PostgreSQL exitosamente.');

    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
      await client.query(schemaSql);
      console.log('✅ Esquema y tablas de PostgreSQL verificados/creados correctamente.');
    }
    client.release();
    return true;
  } catch (err) {
    console.warn('⚠️ Nota PostgreSQL: No se pudo conectar a la base de datos PostgreSQL en el arranque:', err.message);
    console.warn('ℹ️ Asegúrate de que tu PostgreSQL esté corriendo o configura DATABASE_URL en backend/.env');
    isConnected = false;
    return false;
  }
}

function getStatus() {
  return {
    connected: isConnected,
    database: poolConfig.database || (connectionString ? 'PostgreSQL (via URL)' : 'lovvi_db'),
    host: poolConfig.host || 'remote'
  };
}

module.exports = {
  getPool,
  query,
  initializeSchema,
  getStatus,
};
