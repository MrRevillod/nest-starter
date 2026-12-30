import { Body, Controller, Injectable, Module, Post } from "@nestjs/common"
import { createZodDto } from "nestjs-zod"
import { z } from "zod"

export const createUserSchema = z.strictObject({
	email: z.email(),
	age: z.coerce.number().int().min(18),
})
export class CreateUserDto extends createZodDto(createUserSchema) {}

@Injectable()
export class UsersService {
	create(dto: CreateUserDto) {
		return { id: 1, email: dto.email, age: dto.age }
	}
}

@Controller("users")
export class UsersController {
	constructor(private readonly users: UsersService) {}

	@Post()
	create(@Body() dto: CreateUserDto) {
		return this.users.create(dto)
	}
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class UsersModule {}
