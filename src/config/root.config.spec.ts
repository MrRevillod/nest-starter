import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { fileLoader } from "nest-typed-config"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DatabaseConfig } from "../shared/database/database.config.ts"
import { AppConfig } from "./app.config.ts"
import { RootConfig } from "./root.config.ts"

const loadRawConfig = fileLoader({
	absolutePath: join(process.cwd(), "config", "config.toml"),
	ignoreEnvironmentVariableSubstitution: false,
})

const defaultDatabase = {
	host: "localhost",
	port: "5432",
	name: "nest_starter",
	user: "postgres",
	password: "postgres",
}

function validateConfig(rawConfig: Record<string, unknown>) {
	const config = plainToInstance(RootConfig, rawConfig)
	const errors = validateSync(config, {
		forbidUnknownValues: true,
		whitelist: true,
	})
	return { config, errors }
}

function stubDatabaseEnv(values: Partial<Record<string, string | undefined>> = {}) {
	vi.stubEnv("DB_HOST", values.DB_HOST)
	vi.stubEnv("DB_PORT", values.DB_PORT)
	vi.stubEnv("DB_NAME", values.DB_NAME)
	vi.stubEnv("DB_USER", values.DB_USER)
	vi.stubEnv("DB_PASSWORD", values.DB_PASSWORD)
}

describe("configuración TOML", () => {
	afterEach(() => {
		vi.unstubAllEnvs()
	})

	it("usa los valores por defecto del TOML cuando no hay variables de entorno", () => {
		vi.stubEnv("APP_PORT", undefined)
		vi.stubEnv("APP_ADDR", undefined)
		stubDatabaseEnv()

		expect(loadRawConfig()).toEqual({
			app: {
				port: "8000",
				addr: "0.0.0.0",
			},
			database: defaultDatabase,
		})
	})

	it("interpola las variables de entorno sobre los valores por defecto", () => {
		vi.stubEnv("APP_PORT", "9000")
		vi.stubEnv("APP_ADDR", "127.0.0.1")
		stubDatabaseEnv({
			DB_HOST: "db.prod.local",
			DB_PORT: "6543",
			DB_NAME: "production",
			DB_USER: "app",
			DB_PASSWORD: "secret",
		})

		expect(loadRawConfig()).toEqual({
			app: {
				port: "9000",
				addr: "127.0.0.1",
			},
			database: {
				host: "db.prod.local",
				port: "6543",
				name: "production",
				user: "app",
				password: "secret",
			},
		})
	})

	it("convierte los valores interpolados y valida la configuración", () => {
		vi.stubEnv("APP_PORT", "9000")
		vi.stubEnv("APP_ADDR", "127.0.0.1")
		stubDatabaseEnv({ DB_PORT: "6543" })

		const { config, errors } = validateConfig(loadRawConfig())

		expect(errors).toHaveLength(0)
		expect(config.app).toBeInstanceOf(AppConfig)
		expect(config.app.port).toBe(9000)
		expect(config.app.addr).toBe("127.0.0.1")
		expect(config.database).toBeInstanceOf(DatabaseConfig)
		expect(config.database.port).toBe(6543)
	})

	it("rechaza un puerto de app fuera de rango", () => {
		const { errors } = validateConfig({
			app: { port: "70000", addr: "127.0.0.1" },
			database: defaultDatabase,
		})

		expect(errors).toHaveLength(1)
		expect(errors[0]?.property).toBe("app")
		expect(errors[0]?.children?.[0]?.property).toBe("port")
	})

	it("rechaza un puerto de base de datos fuera de rango", () => {
		const { errors } = validateConfig({
			app: { port: "8000", addr: "0.0.0.0" },
			database: { ...defaultDatabase, port: "70000" },
		})

		expect(errors).toHaveLength(1)
		expect(errors[0]?.property).toBe("database")
		expect(errors[0]?.children?.[0]?.property).toBe("port")
	})

	it("rechaza una configuración sin las secciones obligatorias", () => {
		const { errors } = validateConfig({})

		expect(errors.map((error) => error.property).toSorted()).toEqual(["app", "database"])
	})
})
