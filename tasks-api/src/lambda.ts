import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import express from 'express';
import * as serverlessExpressModule from '@vendia/serverless-express';
const serverlessExpress =
  serverlessExpressModule.default || serverlessExpressModule;
import { Handler, Context, APIGatewayProxyEvent } from 'aws-lambda';
import * as dotenv from 'dotenv';

dotenv.config();

let cachedServer: Handler;

async function bootstrap(): Promise<Handler> {
  if (!cachedServer) {
    const expressApp = express();

    const nestApp = await NestFactory.create(
      AppModule,
      new ExpressAdapter(expressApp),
    );

    nestApp.enableCors({ origin: '*', credentials: true });

    await nestApp.init();
    //  TS no tiene tipos perfectos para v4, usamos "as any"
    cachedServer = (serverlessExpress as any)({ app: expressApp }) as Handler;
  }
  return cachedServer;
}

export const handler: Handler = async (
  event: APIGatewayProxyEvent,
  context: Context,
  callback,
) => {
  const server = await bootstrap();
  return server(event, context, callback);
};
