// oxlint-disable-next-line import/no-unassigned-import
import "reflect-metadata"
import { NestFactory } from "@nestjs/core"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"
import { ZodValidationPipe } from "nestjs-zod"

import { AppModule } from "./app.module.ts"
import { AppConfig } from "./config/app.config.ts"

async function bootstrap() {
	const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter())

	app.useGlobalPipes(new ZodValidationPipe())
	app.enableShutdownHooks()

	const config = app.get(AppConfig)
	await app.listen(config.port, config.addr)
}

await bootstrap()
