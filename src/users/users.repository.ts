import { EntityRepository } from "@mikro-orm/postgresql"

import type { User } from "./users.entity.ts"

export class UsersRepository extends EntityRepository<User> {
	public async findByEmail(email: string): Promise<User | null> {
		return this.findOne({ email })
	}

	public async findByUsername(username: string): Promise<User | null> {
		return this.findOne({ username })
	}

	public async save(user: User): Promise<User> {
		return this.upsert(user)
	}
}
