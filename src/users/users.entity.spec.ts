import { describe, expect, it } from "vitest"

import { User } from "./users.entity.ts"

describe("User", () => {
	it("builds a valid user with Temporal timestamps", () => {
		const user = User.builder()
			.withName("Ana")
			.withUsername("ana")
			.withEmail("ana@example.com")
			.build()

		expect(user.name).toBe("Ana")
		expect(user.username).toBe("ana")
		expect(user.email).toBe("ana@example.com")
		expect(user.id).toEqual(expect.any(String))
		expect(user.createdAt).toBeInstanceOf(Temporal.Instant)
		expect(user.updatedAt).toBeInstanceOf(Temporal.Instant)
	})

	it("rejects missing required fields", () => {
		expect(() => User.builder().withName("Ana").build()).toThrow(
			"Missing required fields: username, email",
		)
	})
})
