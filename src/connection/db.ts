import { DB_NAME, DB_PASSWORD, DB_USER, SERVER_URL } from '@config/constants';
import { config as dotenvConfig } from 'dotenv';
import { ConnectionPool, config as SqlConfig } from 'mssql';

import { DatabaseConnectionError } from '@/errors/DatabaseConnectionError';
import { logger } from '@/utils/logger';

dotenvConfig();

const config: SqlConfig = {
  user: DB_USER,
  password: DB_PASSWORD,
  server: SERVER_URL ?? 'localhost',
  database: DB_NAME,
  options: {
    encrypt: true, // Utilizar si estás en Azure
    trustServerCertificate: true, // Utilizar si el SQL Server usa certificados auto-firmados
  },
};

let poolPromise: Promise<ConnectionPool> | undefined;

/**
 * The shared pool, opened by the first query that needs it (069).
 *
 * Requests that arrive while it is opening share the one attempt. **A failed
 * attempt is forgotten**, so the next request tries again: it used to be kept,
 * and one timeout left that server instance failing every query until Vercel
 * replaced it. Once open, `mssql` replaces dropped connections by itself.
 */
export const getPool = (): Promise<ConnectionPool> => {
  poolPromise ??= new ConnectionPool(config).connect().then(
    pool => {
      logger.info('Connected to SQL Server');
      return pool;
    },
    err => {
      poolPromise = undefined;
      logger.error('Database connection failed', err);
      throw new DatabaseConnectionError(err.message);
    }
  );
  return poolPromise;
};

export const closePool = async (): Promise<void> => {
  const open = poolPromise;
  poolPromise = undefined;
  try {
    await (await open)?.close();
    logger.info('Database connection closed');
  } catch (err) {
    logger.error('Error closing database connection', err);
  }
};
