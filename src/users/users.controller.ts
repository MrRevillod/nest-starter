import { Body, Controller, Post } from "@nestjs/common"

import { CreateUserDto } from "./users.dtos.ts"
import { UsersService } from "./users.service.ts"

@Controller("users")
export class UsersController {
	constructor(private readonly users: UsersService) {}

	@Post()
	create(@Body() dto: CreateUserDto) {
		return this.users.create(dto)
	}
}
