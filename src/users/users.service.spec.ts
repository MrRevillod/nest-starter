import { Test, TestingModule } from "@nestjs/testing"
import { expect, vi } from "vitest"

import { UsersRepository } from "./users.repository.ts"
import { UsersService } from "./users.service.ts"

describe("UsersService", () => {
	let service: UsersService
	const repository = {
		save: vi.fn<UsersRepository["save"]>((user) => Promise.resolve(user)),
	}

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UsersService,
				{
					provide: UsersRepository,
					useValue: repository,
				},
			],
		}).compile()

		service = module.get<UsersService>(UsersService)
	})

	it("should be defined", () => {
		expect(service).toBeDefined()
	})
})
