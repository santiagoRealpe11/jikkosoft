import { Injectable } from '@nestjs/common';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  DeleteCommand,
  UpdateCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoDBService {
  private client: DynamoDBDocumentClient;

  constructor() {
    const dynamoClient = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.client = DynamoDBDocumentClient.from(dynamoClient);
  }

  async putItem(tableName: string, item: Record<string, unknown>) {
    const command = new PutCommand({
      TableName: tableName,
      Item: item,
    });
    return this.client.send(command);
  }

  async getItem(tableName: string, key: Record<string, unknown>) {
    const command = new GetCommand({
      TableName: tableName,
      Key: key,
    });
    const result = await this.client.send(command);
    return result.Item;
  }

  async query(
    tableName: string,
    keyCondition: string,
    values: Record<string, unknown>,
  ) {
    const command = new QueryCommand({
      TableName: tableName,
      KeyConditionExpression: keyCondition,
      ExpressionAttributeValues: values,
    });
    const result = await this.client.send(command);
    return result.Items || [];
  }

  async scan(
    tableName: string,
    filterExpression?: string,
    values?: Record<string, unknown>,
  ) {
    const params: {
      TableName: string;
      FilterExpression?: string;
      ExpressionAttributeValues?: Record<string, unknown>;
    } = {
      TableName: tableName,
    };

    if (filterExpression) {
      params.FilterExpression = filterExpression;
      params.ExpressionAttributeValues = values;
    }

    const command = new ScanCommand(params);
    const result = await this.client.send(command);
    return result.Items || [];
  }

  async deleteItem(tableName: string, key: Record<string, unknown>) {
    const command = new DeleteCommand({
      TableName: tableName,
      Key: key,
    });
    return this.client.send(command);
  }

  async updateItem(
    tableName: string,
    key: Record<string, unknown>,
    updateExpression: string,
    values: Record<string, unknown>,
  ) {
    const command = new UpdateCommand({
      TableName: tableName,
      Key: key,
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: values,
      ReturnValues: 'ALL_NEW',
    });
    const result = await this.client.send(command);
    return result.Attributes;
  }
}
