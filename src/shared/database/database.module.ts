import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy"
import { MikroOrmModule } from "@mikro-orm/nestjs"
import { PostgreSqlDriver } from "@mikro-orm/postgresql"
import { Module } from "@nestjs/common"

import { DatabaseConfig } from "./database.config.ts"

@Module({
	imports: [
		MikroOrmModule.forRootAsync({
			driver: PostgreSqlDriver,
			inject: [DatabaseConfig],
			useFactory: (config: DatabaseConfig) => ({
				metadataProvider: ReflectMetadataProvider,
				autoLoadEntities: true,
				discovery: { warnWhenNoEntities: false },
				host: config.host,
				port: config.port,
				dbName: config.name,
				user: config.user,
				password: config.password,
			}),
		}),
	],
})
export class DatabaseModule {}
