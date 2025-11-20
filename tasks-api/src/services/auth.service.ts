import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBService } from './dynamodb.service.js';

interface User extends Record<string, unknown> {
  id: string;
  email: string;
  password: string;
  name: string;
}

@Injectable()
export class AuthService {
  private readonly usersTable = 'Users';

  constructor(
    private readonly dynamoDB: DynamoDBService,
    private readonly jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name: string) {
    // Verificar si el usuario ya existe
    const existingUsers = await this.dynamoDB.scan(
      this.usersTable,
      'email = :email',
      { ':email': email },
    );

    if (existingUsers && existingUsers.length > 0) {
      throw new UnauthorizedException('El email ya está registrado');
    }

    // Encriptar la contraseña
    const hashedPassword = await hash(password, 10);

    // Crear el usuario
    const user: User = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
    };

    // Guardar en DynamoDB
    await this.dynamoDB.putItem(this.usersTable, user);

    // Generar el token JWT
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async login(email: string, password: string) {
    // Buscar el usuario por email
    const users = await this.dynamoDB.scan(this.usersTable, 'email = :email', {
      ':email': email,
    });

    if (!users || users.length === 0) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    const user = users[0] as User;

    // Verificar la contraseña
    const isPasswordValid = await compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    // Generar el token JWT
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async validateUser(userId: string) {
    // Buscar usuario por ID
    const user = await this.dynamoDB.getItem(this.usersTable, { id: userId });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const typedUser = user as User;
    return {
      id: typedUser.id,
      email: typedUser.email,
      name: typedUser.name,
    };
  }
}
