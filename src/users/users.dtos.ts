import { createZodDto } from "nestjs-zod"
import { z } from "zod"

export const createUserSchema = z.strictObject({
	name: z.string().min(1).max(255),
	username: z.string().min(1).max(50),
	email: z.email(),
})

export class CreateUserDto extends createZodDto(createUserSchema) {}
