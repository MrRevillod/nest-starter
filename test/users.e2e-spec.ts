import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test } from "@nestjs/testing"
import { ZodValidationPipe } from "nestjs-zod"
import request from "supertest"
import { describe, expect, it } from "vitest"

import { UsersModule } from "../src/users/users.ts"

describe("users", () => {
	it("validates", async () => {
		const moduleFixture = await Test.createTestingModule({ imports: [UsersModule] }).compile()
		const app = moduleFixture.createNestApplication<NestFastifyApplication>(new FastifyAdapter())
		app.useGlobalPipes(new ZodValidationPipe())
		await app.init()
		await app.getHttpAdapter().getInstance().ready()

		const ok = await request(app.getHttpServer())
			.post("/users")
			.send({ email: "a@b.cl", age: "20" })
		expect(ok.status).toBe(201)
		expect(ok.body).toEqual({ id: 1, email: "a@b.cl", age: 20 })

		const bad = await request(app.getHttpServer()).post("/users").send({ email: "x", age: 3 })
		expect(bad.status).toBe(400)

		await app.close()
	})
})
