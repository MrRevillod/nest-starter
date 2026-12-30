import { StandardSchemaValidationPipe } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"

import { AppModule } from "./app.module.ts"

async function bootstrap() {
	const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter())

	app.useGlobalPipes(new StandardSchemaValidationPipe())
	await app.listen(process.env.PORT ?? 3000)
}

await bootstrap()
