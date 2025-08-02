import { Injectable, Logger } from '@nestjs/common';
import { ConnectionPool } from 'mssql';
import { from, Observable } from 'rxjs';

const APP = 'DatabaseService';

interface TableFeature {
  tableName: string;
  columns: Record<string, string>;
}

@Injectable()
export class DatabaseService<T> {
  private tableName: string;
  private columns: Record<string, string>;

  constructor(
    private readonly connectionPool: ConnectionPool,
    private readonly tableFeature: TableFeature,
  ) {
    this.tableName = tableFeature.tableName;
    this.columns = tableFeature.columns;
  }

  async ensureTableExists(): Promise<void> {
    // Check if table exists
    const tableExists = await this.connectionPool
      .request()
      .query(`SELECT 1 FROM sys.tables WHERE name = '${this.tableName}'`);
  
    if (tableExists.recordset.length === 0) {
      // Create new table if it doesn't exist
      const columnsSQL = Object.entries(this.columns)
        .map(([name, type]) => `[${name}] ${type}`)
        .join(', ');
  
      await this.connectionPool.request().query(`
        CREATE TABLE [${this.tableName}] (${columnsSQL});
      `);
      Logger.log(`✅ Created table: ${this.tableName}`, APP);
    } else {
      // Check for missing columns
      const existingColumns = await this.connectionPool
        .request()
        .query(`
          SELECT COLUMN_NAME 
          FROM INFORMATION_SCHEMA.COLUMNS 
          WHERE TABLE_NAME = '${this.tableName}'
        `);
  
      const existingColumnNames = existingColumns.recordset.map(c => c.COLUMN_NAME);
  
      for (const [name, type] of Object.entries(this.columns)) {
        if (!existingColumnNames.includes(name)) {
          const typeWithDefault =
            type.includes('NOT NULL') && !type.includes('DEFAULT')
              ? `${type} DEFAULT ''` // ensures non-nullable columns get default value
              : type;
      
          await this.connectionPool
            .request()
            .query(`ALTER TABLE [${this.tableName}] ADD [${name}] ${typeWithDefault}`);
          Logger.log(`✅ Added missing column: ${name}`, APP);
        }
      }
      
    }
  }
  
  runQuery(query: string, params: any[] = []): Observable<T[]> {
    Logger.debug(`runQuery(): query: ${query} params: ${JSON.stringify(params)}`, APP);

    const request = this.connectionPool.request();
    params.forEach((param, index) => request.input(`param${index + 1}`, param));

    const parsedQuery = query.replace(/\$(\d+)/g, (_, p1) => `@param${p1}`);
    return from(request.query(parsedQuery).then((result) => result.recordset));
  }

  async save(data: object): Promise<Observable<T[]>> {
    await this.ensureTableExists();
    const fields = Object.keys(data).map((k) => `[${k}]`);
    const values = Object.keys(data).map((_, i) => `@param${i + 1}`);
    const params = Object.values(data);

    const query = `INSERT INTO [${this.tableName}] (${fields.join(', ')}) OUTPUT INSERTED.* VALUES (${values.join(', ')})`;
    return this.runQuery(query, params);
  }

  fetchAll(): Observable<T[]> {
    return this.runQuery(`SELECT * FROM [${this.tableName}]`);
  }

  find(condition: object): Observable<T[]> {
    const keys = Object.keys(condition);
    const params = Object.values(condition);
    const whereClause = keys.map((k, i) => `[${k}] = @param${i + 1}`).join(' AND ');
    const query = `SELECT * FROM [${this.tableName}] WHERE ${whereClause}`;
    return this.runQuery(query, params);
  }

  updateById(id: any, data: object): Observable<T[]> {
    const keys = Object.keys(data);
    const params = Object.values(data);
    params.push(id);
    const setClause = keys.map((k, i) => `[${k}] = @param${i + 1}`).join(', ');
    const query = `UPDATE [${this.tableName}] SET ${setClause} WHERE [id] = @param${keys.length + 1};
                   SELECT * FROM [${this.tableName}] WHERE [id] = @param${keys.length + 1}`;
    return this.runQuery(query, params);
  }

  deleteById(id: any): Observable<T[]> {
    return this.runQuery(`DELETE FROM [${this.tableName}] WHERE [id] = @param1`, [id]);
  }
}
