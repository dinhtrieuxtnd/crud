import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common'
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor'
import { TransformInterceptor } from './shared/interceptors/transform.interceptor'
async function bootstrap() {
    const app = await NestFactory.create(AppModule)

    app.useGlobalPipes(
        new ValidationPipe({
            // Tự động loại bỏ các thuộc tính không được định nghĩa trong DTO
            whitelist: true,
            // Ném lỗi nếu có thuộc tính không được định nghĩa trong DTO
            forbidNonWhitelisted: true,
            // Tự động chuyển đổi kiểu dữ liệu được định nghĩa trong DTO
            transform: true,

            transformOptions: {
                // Chuyển đổi kiểu dữ liệu ngầm định
                enableImplicitConversion: true,
            },
            exceptionFactory: (validationErrors) => {
                console.log(validationErrors)
                return new UnprocessableEntityException(
                    validationErrors.map((error) => ({
                        field: error.property,
                        errors: Object.values(error.constraints as any).join(', '),
                    })),
                )
            },
        }),
    )
    app.useGlobalInterceptors(new LoggingInterceptor())
    app.useGlobalInterceptors(new TransformInterceptor())
    await app.listen(process.env.PORT ?? 3000)
}
bootstrap()
