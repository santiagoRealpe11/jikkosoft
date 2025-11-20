import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt.guard.js';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBService } from '../services/dynamodb.service.js';

interface Task extends Record<string, unknown> {
  id: string;
  userId: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

interface RequestWithUser {
  user: {
    id: string;
    email: string;
    name: string;
  };
}

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  private readonly tasksTable = 'tasks';

  constructor(private readonly dynamoDB: DynamoDBService) {}

  @Get()
  async getTasks(@Request() req: RequestWithUser) {
    const tasks = await this.dynamoDB.query(
      this.tasksTable,
      'userId = :userId',
      { ':userId': req.user.id },
    );
    return tasks;
  }

  @Post()
  async createTask(
    @Request() req: RequestWithUser,
    @Body() body: { title: string },
  ) {
    const task: Task = {
      id: uuidv4(),
      userId: req.user.id,
      title: body.title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    await this.dynamoDB.putItem(this.tasksTable, task);
    return task;
  }

  @Put(':id')
  async updateTask(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { title?: string; completed?: boolean },
  ) {
    // Verificar que la tarea existe y pertenece al usuario
    const task = await this.dynamoDB.getItem(this.tasksTable, {
      userId: req.user.id,
      id: id,
    });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    // Construir la expresión de actualización
    const updates: string[] = [];
    const values: Record<string, unknown> = {};

    if (body.title !== undefined) {
      updates.push('title = :title');
      values[':title'] = body.title;
    }

    if (body.completed !== undefined) {
      updates.push('completed = :completed');
      values[':completed'] = body.completed;
    }

    if (updates.length === 0) {
      return task;
    }

    const updateExpression = 'SET ' + updates.join(', ');

    const updatedTask = await this.dynamoDB.updateItem(
      this.tasksTable,
      { userId: req.user.id, id: id },
      updateExpression,
      values,
    );

    return updatedTask;
  }

  @Delete(':id')
  async deleteTask(@Request() req: RequestWithUser, @Param('id') id: string) {
    // Verificar que la tarea existe y pertenece al usuario
    const task = await this.dynamoDB.getItem(this.tasksTable, {
      userId: req.user.id,
      id: id,
    });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    await this.dynamoDB.deleteItem(this.tasksTable, {
      userId: req.user.id,
      id: id,
    });

    return { message: 'Tarea eliminada exitosamente' };
  }
}
