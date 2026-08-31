import path from "path";
import { fileURLToPath } from "url";
import swaggerJSDoc from "swagger-jsdoc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Prueba de desempeño API - RiwiMediCare Plus",
      version: "1.0.0",
      description:
        "API Node.js + Express + TypeScript + Sequelize + PostgreSQL + JWT — Gestión de solicitudes de abastecimiento (Clínicas, Almacenes, Medicamentos, Inventario, Solicitudes) — Roles: administrador, gestor_solicitudes",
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
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Ana" },
            email: { type: "string", example: "ana@example.com" },
            role: { type: "string", enum: ["administrador", "gestor_solicitudes"], example: "gestor_solicitudes" },
            estado: { type: "string", enum: ["activo", "inactivo", "eliminado"], example: "activo" },
          },
        },
        Clinic: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            nombre: { type: "string", example: "Clínica Central" },
            nit: { type: "string", example: "900123456-1" },
            direccion: { type: "string", example: "Cra 10 #20-30" },
            telefono: { type: "string", example: "3001234567" },
            responsableId: { type: "integer", example: 1 },
            estado: { type: "string", enum: ["activa", "inactiva", "eliminada"] },
          },
        },
        Warehouse: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            nombre: { type: "string", example: "Almacén Norte" },
            direccion: { type: "string", example: "Calle 5 #10-20" },
            telefono: { type: "string", example: "3007654321" },
            estado: { type: "string", enum: ["activo", "inactivo", "eliminado"] },
          },
        },
        Medication: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            nombre: { type: "string", example: "Paracetamol 500mg" },
            codigo: { type: "string", example: "MED-001" },
            descripcion: { type: "string", example: "Analgésico" },
            laboratorio: { type: "string", example: "Bayer" },
            estado: { type: "string", enum: ["disponible", "no_disponible", "eliminado"] },
          },
        },
        Inventory: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            warehouseId: { type: "integer", example: 1 },
            medicationId: { type: "integer", example: 1 },
            stock: { type: "integer", example: 100 },
            lote: { type: "string", example: "L001" },
            fechaVencimiento: { type: "string", format: "date", example: "2026-12-31" },
          },
        },
        SupplyRequest: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            clinicId: { type: "integer", example: 1 },
            medicationId: { type: "integer", example: 1 },
            warehouseId: { type: "integer", example: 1 },
            quantity: { type: "integer", example: 50 },
            status: {
              type: "string",
              enum: ["pendiente", "aprobada", "rechazada", "en_transito", "entregada", "cancelada", "anulada"],
              example: "pendiente",
            },
            requestedBy: { type: "integer", example: 1 },
            observaciones: { type: "string", example: "Urgente" },
          },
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
