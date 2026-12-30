import { Module } from "@nestjs/common"

import { ConfigModule } from "./config/root.config.ts"
import { UsersModule } from "./users/users.ts"

@Module({
	imports: [ConfigModule, UsersModule],
})
export class AppModule {}
