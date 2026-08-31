# Prueba de Desempeño — Módulo 5.2 Node.js — RiwiMediCare Plus

API REST para gestionar solicitudes de abastecimiento de medicamentos (clínicas, almacenes, medicamentos, inventario, solicitudes) con autenticación JWT y roles.

## Información del Coder

- **Nombre del Coder:** [Tu nombre aquí]
- **Clan:** [Tu clan aquí]
- **Programa:** Ruta Avanzada — Node.js

## Tecnologías utilizadas

- **Runtime:** Node.js 20+ (requerido 18+), TypeScript 5.9, ESM (`type: module`)
- **Framework:** Express 5.2, CORS
- **ORM:** Sequelize 6.37 + sequelize-typescript 2.1, `reflect-metadata`
- **Base de datos:** PostgreSQL 16 (alpine) — relacional
- **Autenticación:** JWT (`jsonwebtoken` 9.0, `bcrypt` 6.0)
- **Documentación:** Swagger (`swagger-jsdoc` 6.3 + `swagger-ui-express` 5.0) en `/api/docs`
- **Carga de datos:** `multer` 2.3 (Seeders JSON)
- **Tests:** Jest 29 + `ts-jest` 29 + `supertest` 7, `jest --coverage` >40% por service
- **Contenedores:** Docker + Docker Compose (API + Postgres + volumen `pgdata` + healthcheck)

## Estructura del proyecto

```
src/
  app.ts                 # Express app, Swagger, montaje rutas /api
  server.ts              # connectDB + listen 0.0.0.0:3005
  config/database.ts     # Sequelize-Typescript, allModels + initAssociations
  types/{roles,requestStatus,common}.ts
  models/{user,clinic,warehouse,medication,inventory,supplyRequest,index}.ts
  repositories/*         # Data access (Sequelize)
  services/*             # Lógica negocio, validaciones, transacciones
  controllers/*          # Handlers Express + AppError
  routes/{auth,user,clinic,warehouse,medication,inventory,supplyRequest,seed}.ts
  middlewares/{auth,role}.ts
  docs/swagger.ts
  utils/{errors,pagination}.ts
seed_examples/{users,clinics,warehouses,medications}.json
```

## Instructivo de Instalación

### Prerrequisitos

- Node.js 18+ y npm
- Docker y Docker Compose (para DB portable, evita colisión `5432` local)

### Opción A — Docker (recomendada, portable en cualquier equipo)

```bash
cp .env.example .env
# Edita .env si tu 5433 está ocupado: DB_HOST_PORT=5432
docker compose up --build -d
docker compose logs -f backend   # ✅ Database connected successfully + 🚀 Server running on http://0.0.0.0:3005
```

- API: `http://localhost:3005` — `GET /health` → `{"status":"ok"}` — Docs `http://localhost:3005/api/docs`
- Postgres dockerizado: `localhost:5433` (host) → `db:5432` (interno), `backend_db` con 6 tablas, healthcheck `pg_isready`, volumen `pgdata`

### Opción B — Local sin Docker

```bash
npm install
cp .env.example .env
# Cambia DB_HOST=localhost y DB_HOST_PORT=5432 si Postgres local, o usa host.docker.internal
npm run dev   # tsx watch src/server.ts
# o
npm run build && npm start  # tsc + node dist/server.js
```

## Ejemplo de Variables de Entorno

`.env.example` (copia a `.env`):

```ini
APP_PORT=3005

# Docker Compose: usa "db" (servicio postgres). Local sin Docker: usa "localhost" o "host.docker.internal"
DB_HOST=db
DB_PORT=5432
# Puerto en host para BD dockerizada. 5433 evita colisión con Postgres local en 5432. Si no tienes Postgres en host, usa 5432.
DB_HOST_PORT=5433
DB_DATABASE=backend_db
DB_PASSWORD=12345
DB_USER=postgres

JWT_SECRET_KEY=Llave_secreta
JWT_EXPIRE_IN=15m
```

`docker-compose.yml` hace override `DB_HOST: db` y `DB_PORT: 5432` dentro de Compose; `.env` `DB_HOST_PORT` solo afecta mapeo host.

## Ejemplo de cómo realizar la Ejecución del proyecto

```bash
# 1. Levantar
docker compose up --build -d

# 2. Verificar
curl http://localhost:3005/health
# {"status":"ok"}

curl http://localhost:3005/api/docs.json | head -c 200
# {"openapi":"3.0.0","info":{"title":"Prueba de desempeño API - RiwiMediCare Plus",...}}

# 3. Auth (público, sin JWT, el usuario elige role)
curl -X POST http://localhost:3005/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@test.com","password":"Password123","role":"administrador"}'
# {"user":{"id":2,"name":"Admin","email":"admin@test.com","role":"administrador"},"token":"eyJ..."}

curl -X POST http://localhost:3005/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Password123"}'
# {"user":{...,"role":"administrador"},"token":"eyJ..."}

TOKEN=$(curl -s -X POST http://localhost:3005/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Password123"}' | jq -r .token)

# 4. Clínicas (solo administrador)
curl -X POST http://localhost:3005/api/clinics -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre":"Clínica Central","nit":"900123456-1","direccion":"Cra 10 #20-30"}'

# 5. Almacenes / Medicamentos (solo administrador)
curl -X POST http://localhost:3005/api/warehouses -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre":"Almacén Norte","direccion":"Calle 5 #10-20"}'

curl -X POST http://localhost:3005/api/medications -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nombre":"Paracetamol 500mg","codigo":"MED-001"}'

# 6. Inventario (solo administrador, delta incremental PATCH)
curl -X POST http://localhost:3005/api/inventories -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"warehouseId":2,"medicationId":2,"stock":100,"lote":"L001"}'

curl -X PATCH http://localhost:3005/api/inventories/1 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"delta":50}'   # 100->150
curl -X PATCH http://localhost:3005/api/inventories/1 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"delta":-20}'  # 150->130

# 7. Solicitudes (gestor y administrador)
TOKEN_GESTOR=$(curl -s -X POST http://localhost:3005/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"gestor@test.com","password":"Password123"}' | jq -r .token)

curl -X POST http://localhost:3005/api/requests -H "Authorization: Bearer $TOKEN_GESTOR" -H "Content-Type: application/json" \
  -d '{"clinicId":2,"medicationId":2,"warehouseId":2,"quantity":10}'  # 201, decrementa stock 130->120

curl -X PATCH http://localhost:3005/api/requests/1/status -H "Authorization: Bearer $TOKEN_GESTOR" -H "Content-Type: application/json" \
  -d '{"status":"aprobada"}'

curl http://localhost:3005/api/requests -H "Authorization: Bearer $TOKEN"  # activas
curl http://localhost:3005/api/requests/history -H "Authorization: Bearer $TOKEN"
curl http://localhost:3005/api/requests/clinic/2 -H "Authorization: Bearer $TOKEN"

# Roles: gestor 403 en POST /clinics|warehouses|medications|inventories, 401 sin token
```

## Ejemplo de cómo ejecutar los seeders para cargar los archivos JSON con data de prueba

Seeders vía `multer` con 4 endpoints separados (solo `administrador`, campo `file`):

```bash
TOKEN_ADMIN=$(curl -s -X POST http://localhost:3005/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Password123"}' | jq -r .token)

# 1. Users
curl -X POST http://localhost:3005/api/seed/users -H "Authorization: Bearer $TOKEN_ADMIN" -F file=@seed_examples/users.json
# {"message":"Seed users completado","inserted":2,"skipped":0,"errors":[]}

# 2. Clinics
curl -X POST http://localhost:3005/api/seed/clinics -H "Authorization: Bearer $TOKEN_ADMIN" -F file=@seed_examples/clinics.json

# 3. Warehouses
curl -X POST http://localhost:3005/api/seed/warehouses -H "Authorization: Bearer $TOKEN_ADMIN" -F file=@seed_examples/warehouses.json

# 4. Medications
curl -X POST http://localhost:3005/api/seed/medications -H "Authorization: Bearer $TOKEN_ADMIN" -F file=@seed_examples/medications.json
```

JSON ejemplos en `seed_examples/`:

```json
// seed_examples/users.json
[
  { "name": "Admin Seed", "email": "admin.seed@test.com", "password": "Password123", "role": "administrador" },
  { "name": "Gestor Seed", "email": "gestor.seed@test.com", "password": "Password123", "role": "gestor_solicitudes" }
]
```

Duplicados (`nit`, `codigo`, `email`, `warehouseId+medicationId`) se cuentan en `skipped` sin error.

## Pruebas Unitarias

```bash
npm test                 # jest --coverage
npm run test:watch
```

- 2 suites `tests/unit/supplyRequest.creation.test.ts` (creación + stock) y `tests/unit/supplyRequest.status.test.ts` (transición + anulación Opción A) con `jest.mock` inline (`CommonJS` más común)
- Threshold por service `src/services/supplyRequest.service.ts: lines 40 branches 30` — actual `61.46% lines 66.66%` `PASS`, global `60.51% lines`

## Backup de la base de datos

```bash
# Con Docker Compose en ejecución (postgres en 5433 host)
PGPASSWORD=12345 pg_dump -h 127.0.0.1 -p 5433 -U postgres backend_db > backup.sql
ls -lh backup.sql
# Incluido simple pg_dump (sin --clean), con 6 tablas + ENUMs
```

Verificado `\dt` 6 tablas: `users` (`role` administrador|gestor_solicitudes, `estado`), `clinics` (`nit` UNIQUE), `warehouses`, `medications` (`codigo` UNIQUE), `inventories` (`UNIQUE warehouseId+medicationId`, `stock>=0`), `supply_requests` (`status` 7 valores `anulada` = eliminado lógico, `quantity>0`).

## Documentación Swagger

- UI: `http://localhost:3005/api/docs` + `http://localhost:3005/api-docs` (alias)
- JSON: `http://localhost:3005/api/docs.json`
- Cada ruta con `security: bearerAuth` (excepto `POST /api/auth/register|login` públicas), `POST /api/users` legacy público

## URL del repositorio en GitHub

> Repositorio público: **https://github.com/[tu-usuario]/prueba-desempeno-node** ← reemplazar

## Criterios de aceptación y notas

- `POST /api/auth/register` público sin JWT, el usuario elige `role`; todas las demás `/api/*` protegidas con `Authorization: Bearer <token>` ( `authMiddleware` exige `role` en token, `authorizeRoles` valida `403`)
- `administrador` CRUD completo clínicas/almacenes/medicamentos/solicitudes + puede hacer todo lo de `gestor_solicitudes`; `gestor_solicitudes` crea solicitudes, actualiza estado, consulta historial; `GET /requests` y `GET /requests/history` autenticado para ambos
- Eliminación lógica vía `estado='eliminada'|'eliminado'` y `status='anulada'` (no `destroy`), `GET` excluye anuladas por defecto (`includeDeleted`/`includeAnuladas=true` para verlas)
- Validaciones: `clinic`/`medication` existencia, `stock` suficiente (transacción `LOCK.UPDATE`), `quantity>0`, `NIT` duplicado `409`, estados válidos con `ALLOWED_STATUS_TRANSITIONS`, `anulación` Opción A reabona `+quantity` solo si `from pendiente|aprobada`
- Inventario real-world `PATCH /inventories/:id {delta}` incremental con `transaction`, `delta 0` `400`, `stock insuficiente` `400`
- Docker: imagen `node:20` instala deps, `docker-compose.yml` con `db` `postgres:16-alpine` `pgdata` volumen + healthcheck `pg_isready`
- Gitflow: `main`, `develop`, `feature/*` con Conventional Commits (`feat:`, `test:`, `docs:`)

## Entrega Moodle

```bash
zip -r entrega.zip . -x "node_modules/*" "dist/*" "coverage/*" ".git/*"
# Incluye backup.sql en la raíz del zip, excluye node_modules
ls -lh entrega.zip backup.sql
```
