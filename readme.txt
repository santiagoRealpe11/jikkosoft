En el desarrollo de este ejercicio se utilizaron las siguientes tecnologías:

Frontend:

Aplicación SPA desarrollada en Angular 20.
incluye formulario de login/registro y vista principal con lista de tareas.
se hizo el despliegue en AWS (S3 + CloudFront).

Backend:

API REST desarrollada en Node.js con nestjs.
Endpoints: /register, /login, /tasks (GET/POST/PUT/DELETE).
Base de datos: Amazon DynamoDB.
Despliegue con AWS Lambda + API Gateway.
Autenticación con JWT.

Infraestructura:

Definida como código (Terraform o AWS CDK


Adjunto la url del despliegue en AWS

https://d1cdobekjmarn.cloudfront.net