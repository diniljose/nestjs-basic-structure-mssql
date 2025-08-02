import { Body, Controller, Logger, Post } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('token')
  login(@Body() userLoginDTO: any) {
    Logger.debug(`login() UserLoginDTO:[${JSON.stringify(Object.keys(userLoginDTO))} values ${JSON.stringify(Object.values(userLoginDTO).length)}]`);
  
    const fedoId = userLoginDTO.fedo_id; // extract string from the object
  
    return this.userService.save(fedoId);
  }
}
