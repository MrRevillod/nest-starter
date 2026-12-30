import { Type } from "class-transformer"
import { IsInt, IsString, Max, Min } from "class-validator"

export class DatabaseConfig {
	@IsString()
	host!: string

	@IsInt()
	@Min(1)
	@Max(65535)
	@Type(() => Number)
	port!: number

	@IsString()
	name!: string

	@IsString()
	user!: string

	@IsString()
	password!: string
}
