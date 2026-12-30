import { Injectable } from "@nestjs/common"

import { CreateUserDto } from "./users.dtos.ts"
import { User } from "./users.entity.ts"
import { UsersRepository } from "./users.repository.ts"

@Injectable()
export class UsersService {
	constructor(private readonly usersRepository: UsersRepository) {}

	public async create(dto: CreateUserDto): Promise<User> {
		const user = User.builder()
			.withName(dto.name)
			.withEmail(dto.email)
			.withUsername(dto.username)
			.build()

		return this.usersRepository.save(user)
	}
}
