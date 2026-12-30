import { StandardSchemaValidationPipe } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { describe, it, expect } from "vitest"

import { UsersModule } from "../src/users/users.js"

describe("users", () => {
	it("validates", async () => {
		const m = await Test.createTestingModule({
			imports: [UsersModule],
		}).compile()
		const app = m.createNestApplication()
		app.useGlobalPipes(new StandardSchemaValidationPipe())
		await app.init()
		const ok = await request(app.getHttpServer())
			.post("/users")
			.send({ email: "a@b.cl", age: "20" })
		expect(ok.status).toBe(201)
		expect(ok.body).toEqual({ id: 1, email: "a@b.cl", age: 20 })
		const bad = await request(app.getHttpServer())
			.post("/users")
			.send({ email: "x", age: 3, admin: true })
		expect(bad.status).toBe(400)
		console.log(bad.body)
		await app.close()
	})
})
