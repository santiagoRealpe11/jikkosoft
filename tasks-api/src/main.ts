import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para que Angular pueda conectarse
  app.enableCors({
    origin: 'http://localhost:4200', // URL de tu frontend Angular
    credentials: true,
  });

  await app.listen(3000);
  console.log('🚀 API corriendo en http://localhost:3000');
  console.log('ENV LOADING TEST:', process.env.AWS_ACCESS_KEY_ID);
}
bootstrap();
