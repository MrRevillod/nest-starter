import { Module } from "@nestjs/common"

import { ConfigModule } from "./config/root.config.ts"
import { DatabaseModule } from "./shared/database/database.module.ts"
import { UsersModule } from "./users/users.module.ts"

@Module({
	imports: [ConfigModule, DatabaseModule, UsersModule],
})
export class AppModule {}
