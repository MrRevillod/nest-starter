import { Type } from "class-transformer"
import { IsInt, IsString, Max, Min } from "class-validator"

export class AppConfig {
	@IsInt()
	@Min(1)
	@Max(65535)
	@Type(() => Number)
	port!: number

	@IsString()
	addr!: string
}
