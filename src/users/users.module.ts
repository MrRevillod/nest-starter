import { MikroOrmModule } from "@mikro-orm/nestjs"
import { Module } from "@nestjs/common"

import { UsersController } from "./users.controller.ts"
import { User } from "./users.entity.ts"
import { UsersService } from "./users.service.ts"

@Module({
	imports: [MikroOrmModule.forFeature([User])],
	controllers: [UsersController],
	providers: [UsersService],
})
export class UsersModule {}
