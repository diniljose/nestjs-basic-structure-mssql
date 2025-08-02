// src/lib/database/database.module.ts
import { AsyncModuleConfig } from '@golevelup/nestjs-modules';
import { DynamicModule, Module } from '@nestjs/common';
import { DatabaseCoreModule } from './database-core.module';
import { createDatabasePoolConnection, createDatabaseProviders } from './database.provider';
import { DatabaseModuleOptions } from './interfaces/database-options.interface';
import { DatabaseFeatureOptions } from './interfaces/database.interface';

@Module({})
export class DatabaseModule {
  static forRoot(options: DatabaseModuleOptions): DynamicModule {
    return DatabaseCoreModule.forRoot(DatabaseCoreModule, options);
  }

  static forRootAsync(options: AsyncModuleConfig<DatabaseModuleOptions>): DynamicModule {
    return DatabaseCoreModule.forRootAsync(DatabaseCoreModule, options);
  }

  static forFeature(options: DatabaseFeatureOptions): DynamicModule {
    const databaseProvider = createDatabaseProviders(options);
    return {
      module: DatabaseModule,
      imports: [DatabaseCoreModule.Deferred],
      providers: [createDatabasePoolConnection(), ...databaseProvider],
      exports: [...databaseProvider],
    };
  }
}
