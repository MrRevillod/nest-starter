import { getRepositoryToken } from "@mikro-orm/nestjs"
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test } from "@nestjs/testing"
import { ZodValidationPipe } from "nestjs-zod"
import request from "supertest"
import { describe, expect, it } from "vitest"

import { User } from "../src/users/users.entity.ts"
import { UsersModule } from "../src/users/users.module.ts"
import { UsersRepository } from "../src/users/users.repository.ts"

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value)
}

describe("users", () => {
	it("validates", async () => {
		const repository: Pick<UsersRepository, "save"> = {
			save: (user) => Promise.resolve(user),
		}
		const moduleFixture = await Test.createTestingModule({ imports: [UsersModule] })
			.overrideProvider(UsersRepository)
			.useValue(repository)
			.overrideProvider(getRepositoryToken(User))
			.useValue(repository)
			.compile()

		const app = moduleFixture.createNestApplication<NestFastifyApplication>(new FastifyAdapter())
		app.useGlobalPipes(new ZodValidationPipe())
		await app.init()
		await app.getHttpAdapter().getInstance().ready()

		const ok = await request(app.getHttpServer()).post("/users").send({
			name: "Ana",
			username: "ana",
			email: "a@b.cl",
		})
		expect(ok.status).toBe(201)
		const body: unknown = ok.body
		expect(isRecord(body)).toBe(true)
		if (!isRecord(body)) {
			throw new Error("Expected an object response")
		}
		expect(body).toMatchObject({
			name: "Ana",
			username: "ana",
			email: "a@b.cl",
		})
		expect(typeof body.id).toBe("string")
		expect(typeof body.createdAt).toBe("string")
		expect(typeof body.updatedAt).toBe("string")

		const bad = await request(app.getHttpServer()).post("/users").send({
			name: "",
			username: "ana",
			email: "x",
		})
		expect(bad.status).toBe(400)

		await app.close()
	})
})
