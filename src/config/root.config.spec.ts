import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { fileLoader } from "nest-typed-config"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AppConfig } from "./app.config.ts"
import { RootConfig } from "./root.config.ts"

const loadRawConfig = fileLoader({
	absolutePath: join(process.cwd(), "config", "config.toml"),
	ignoreEnvironmentVariableSubstitution: false,
})

function validateConfig(rawConfig: Record<string, unknown>) {
	const config = plainToInstance(RootConfig, rawConfig)
	const errors = validateSync(config, {
		forbidUnknownValues: true,
		whitelist: true,
	})
	return { config, errors }
}

describe("configuración TOML", () => {
	afterEach(() => {
		vi.unstubAllEnvs()
	})

	it("usa los valores por defecto del TOML cuando no hay variables de entorno", () => {
		vi.stubEnv("APP_PORT", undefined)
		vi.stubEnv("APP_ADDR", undefined)

		expect(loadRawConfig()).toEqual({
			app: {
				port: "8000",
				addr: "0.0.0.0",
			},
		})
	})

	it("interpola las variables de entorno sobre los valores por defecto", () => {
		vi.stubEnv("APP_PORT", "9000")
		vi.stubEnv("APP_ADDR", "127.0.0.1")

		expect(loadRawConfig()).toEqual({
			app: {
				port: "9000",
				addr: "127.0.0.1",
			},
		})
	})

	it("convierte los valores interpolados y valida la configuración", () => {
		vi.stubEnv("APP_PORT", "9000")
		vi.stubEnv("APP_ADDR", "127.0.0.1")

		const { config, errors } = validateConfig(loadRawConfig())

		expect(errors).toHaveLength(0)
		expect(config.app).toBeInstanceOf(AppConfig)
		expect(config.app.port).toBe(9000)
		expect(config.app.addr).toBe("127.0.0.1")
	})

	it("rechaza un puerto fuera de rango", () => {
		const { errors } = validateConfig({ app: { port: "70000", addr: "127.0.0.1" } })

		expect(errors).toHaveLength(1)
		expect(errors[0]?.property).toBe("app")
		expect(errors[0]?.children?.[0]?.property).toBe("port")
	})

	it("rechaza una configuración sin la sección app", () => {
		const { errors } = validateConfig({})

		expect(errors).toHaveLength(1)
		expect(errors[0]?.property).toBe("app")
	})
})
