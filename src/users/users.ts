import { Body, Controller, Injectable, Module, Post } from "@nestjs/common"
import { z } from "zod"

export const createUserSchema = z.strictObject({
	email: z.email(),
	age: z.coerce.number().int().min(18),
})
export type CreateUser = z.infer<typeof createUserSchema>

@Injectable()
export class UsersService {
	create(dto: CreateUser) {
		return { id: 1, ...dto }
	}
}

@Controller("users")
export class UsersController {
	constructor(private readonly users: UsersService) {}

	@Post()
	create(@Body({ schema: createUserSchema }) dto: CreateUser) {
		return this.users.create(dto)
	}
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class UsersModule {}
