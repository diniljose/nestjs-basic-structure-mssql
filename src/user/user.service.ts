import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { catchError, map } from 'rxjs';
import { createDatabaseProviderToken } from 'src/lib/database/database.provider';
import { DatabaseService } from 'src/lib/database/database.service';
import { UserTableDefinition } from 'src/models/user.model';

@Injectable()
export class UserService {
  constructor(
    @Inject(createDatabaseProviderToken(UserTableDefinition.tableName))
    private readonly db: DatabaseService<any>,
  ) {}


 async save(fedoId: string) {
    if (typeof fedoId !== 'string' || !fedoId.trim()) {
      throw new BadRequestException('Invalid fedoId provided');
    }

    return (await this.db.save({ fedo_id: fedoId })).pipe(
      catchError((err) => {
        throw new BadRequestException(err.message || err);
      }),
      map((res) => res),
    );
  }
      
}
