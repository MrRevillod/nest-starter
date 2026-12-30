import { Type } from "class-transformer"
import { IsDefined, ValidateNested } from "class-validator"
import { fileLoader, TypedConfigModule } from "nest-typed-config"
import { join } from "node:path"

import { DatabaseConfig } from "../shared/database/database.config.ts"
import { AppConfig } from "./app.config.ts"

export class RootConfig {
	@IsDefined()
	@ValidateNested()
	@Type(() => AppConfig)
	app!: AppConfig

	@IsDefined()
	@ValidateNested()
	@Type(() => DatabaseConfig)
	database!: DatabaseConfig
}

export const ConfigModule = TypedConfigModule.forRoot({
	schema: RootConfig,
	load: fileLoader({
		absolutePath: join(process.cwd(), "config", "config.toml"),
		ignoreEnvironmentVariableSubstitution: false,
	}),
})
