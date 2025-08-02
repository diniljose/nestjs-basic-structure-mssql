import { Logger, Provider } from '@nestjs/common';
import * as mssql from 'mssql';
import { DATABASE_FEATURE, DATABASE_MODULE_OPTIONS, DATABASE_POOL } from './database.constants';
import { DatabaseService } from './database.service';
import { DatabaseModuleOptions } from './interfaces/database-options.interface';
import { DatabaseFeatureOptions } from './interfaces/database.interface';

export function createDatabasePoolConnection(): Provider {
  return {
    provide: DATABASE_POOL,
    useFactory: async (options: DatabaseModuleOptions) => {
      const pool = new mssql.ConnectionPool({
        user: 'testuser',
        password: 'test',
        server: 'localhost',
        database: 'kala-kwt',
        options: { encrypt: true, trustServerCertificate: true },
        port: 1433,
      });

      try {
        await pool.connect();
        Logger.log('✅ MSSQL connected successfully', 'MSSQL');

        const testResult = await pool.request().query('SELECT 1 AS number');
        if (testResult.recordset.length > 0) {
          Logger.log('✅ MSSQL test query succeeded', 'MSSQL');
        } else {
          Logger.warn('⚠️ MSSQL test query returned no results', 'MSSQL');
        }

        return pool;
      } catch (error) {
        Logger.error(`❌ Unable to connect to MSSQL: ${error.message}`, 'MSSQL');
        throw error;
      }
    },
    inject: [DATABASE_MODULE_OPTIONS],
  };
}

export function createDatabaseProviderToken(tableName: string): string {
  return `${DATABASE_FEATURE}:${tableName}`;
}

export function createDatabaseProviders(feature: DatabaseFeatureOptions): Provider[] {
  const token = createDatabaseProviderToken(feature.tableName);

  return [
    {
      inject: [DATABASE_POOL],
      provide: token,
      useFactory: (pool: mssql.ConnectionPool) => 
        new DatabaseService(pool, {
          tableName: feature.tableName,
          columns: feature.columns, // ✅ now passing columns
        }),
    },
  ];
}
