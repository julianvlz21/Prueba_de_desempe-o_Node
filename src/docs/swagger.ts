import path from "path";
import { fileURLToPath } from "url";
import swaggerJSDoc from "swagger-jsdoc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Prueba de desempeño API",
      version: "1.0.0",
      description:
        "API Node.js + Express + Sequelize-TypeScript + pgAdmin — Modelo User simplificado (id, name, email, password) con flujo Model → Repository → Service → Controller",
    },
    servers: [
      {
        url: "/",
        description: "Servidor actual (relativo)",
      },
      {
        url: "http://localhost:3005",
        description: "Servidor local (localhost:3005)",
      },
      {
        url: "http://127.0.0.1:3005",
        description: "Servidor IP local (127.0.0.1:3005)",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [
    path.join(__dirname, "../routes/*.ts").replace(/\\/g, "/"),
    path.join(__dirname, "../routes/*.js").replace(/\\/g, "/"),
  ],
};

export const swaggerSpec = swaggerJSDoc(options);
