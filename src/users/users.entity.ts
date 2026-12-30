import { Entity, PrimaryKey, Property } from "@mikro-orm/decorators/legacy"
import { InstantType } from "mikro-orm-temporal"
import { randomUUID } from "node:crypto"

import { UsersRepository } from "./users.repository.ts"

@Entity({ repository: () => UsersRepository })
export class User {
	@PrimaryKey({ type: "uuid" })
	id: string = randomUUID()

	@Property()
	name!: string

	@Property({ unique: true })
	username!: string

	@Property({ unique: true })
	email!: string

	@Property({ type: InstantType, onCreate: () => Temporal.Now.instant() })
	createdAt: Temporal.Instant = Temporal.Now.instant()

	@Property({
		type: InstantType,
		onCreate: () => Temporal.Now.instant(),
		onUpdate: () => Temporal.Now.instant(),
	})
	updatedAt: Temporal.Instant = Temporal.Now.instant()

	static builder(): UserBuilder {
		return new UserBuilder()
	}
}

export class UserBuilder {
	private name?: string
	private username?: string
	private email?: string

	withName(value: string): this {
		this.name = value.trim()
		return this
	}

	withUsername(value: string): this {
		this.username = value.trim()
		return this
	}

	withEmail(value: string): this {
		this.email = value.trim()
		return this
	}

	build(): User {
		const { name, username, email } = this

		if (!name || !username || !email) {
			const missing = [
				...(name ? [] : ["name"]),
				...(username ? [] : ["username"]),
				...(email ? [] : ["email"]),
			]

			throw new Error(`Missing required fields: ${missing.join(", ")}`)
		}

		const user = new User()

		user.name = name
		user.username = username
		user.email = email

		return user
	}
}
