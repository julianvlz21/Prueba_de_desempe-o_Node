-- Backup schema-only: solo CREATE TABLE (creacion de modelos)
-- Generado con pg_dump -s filtrado a CREATE TABLE

CREATE TABLE public.clinics (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    nit character varying(20) NOT NULL,
    direccion character varying(255) NOT NULL,
    telefono character varying(20),
    "responsableId" integer,
    estado public.enum_clinics_estado DEFAULT 'activa'::public.enum_clinics_estado NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);



CREATE TABLE public.inventories (
    id integer NOT NULL,
    "warehouseId" integer NOT NULL,
    "medicationId" integer NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    lote character varying(50),
    "fechaVencimiento" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);



CREATE TABLE public.medications (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    codigo character varying(50) NOT NULL,
    descripcion text,
    laboratorio character varying(100),
    estado public.enum_medications_estado DEFAULT 'disponible'::public.enum_medications_estado NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);



CREATE TABLE public.supply_requests (
    id integer NOT NULL,
    "clinicId" integer NOT NULL,
    "medicationId" integer NOT NULL,
    "warehouseId" integer NOT NULL,
    quantity integer NOT NULL,
    status public.enum_supply_requests_status DEFAULT 'pendiente'::public.enum_supply_requests_status NOT NULL,
    "requestedBy" integer NOT NULL,
    observaciones text,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);



CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    password character varying(255) NOT NULL,
    role public.enum_users_role DEFAULT 'gestor_solicitudes'::public.enum_users_role NOT NULL,
    estado public.enum_users_estado DEFAULT 'activo'::public.enum_users_estado NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);



CREATE TABLE public.warehouses (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    direccion character varying(255) NOT NULL,
    telefono character varying(20),
    estado public.enum_warehouses_estado DEFAULT 'activo'::public.enum_warehouses_estado NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


