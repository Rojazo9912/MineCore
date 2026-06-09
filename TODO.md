# 📋 Tareas Pendientes: Conexión de Datos (Fase 5)

Este documento detalla los pasos exactos que faltan para conectar toda la interfaz de la aplicación con la base de datos real (Supabase en la nube y Dexie.js en modo offline).

## 1. Dashboard Web (Supabase)
*El objetivo aquí es reemplazar la data "quemada" (mock data) en los arrays `const records = []` por llamadas reales a la base de datos de Supabase.*

### A. Página de Reportes (`src/app/dashboard/reportes/page.tsx`)
- [ ] Importar `createClient` de `@/lib/supabase/client`.
- [ ] Mover el componente a un Server Component (hacerlo asíncrono y quitar `'use client'`) o usar `useEffect` para fetchear los datos.
- [ ] Ejecutar el query: `supabase.from('front_reports').select('*, fronts(name), profiles(full_name)')`.
- [ ] Reemplazar la variable estática `reports` mapeando la respuesta del query a la tabla HTML.

### B. Página de Explosivos (`src/app/dashboard/explosivos/page.tsx`)
- [ ] Configurar el fetcher de Supabase en la página.
- [ ] Ejecutar el query: `supabase.from('explosive_records').select('*')`.
- [ ] Recalcular dinámicamente los KPIs de la parte superior (Total Usado Hoy, Merma del Turno) basándote en los registros traídos.
- [ ] Mapear los registros obtenidos en la tabla "Registros del Turno".

### C. Página de Maquinaria (`src/app/dashboard/maquinaria/page.tsx`)
- [ ] Ejecutar el query: `supabase.from('equipment').select('*')`.
- [ ] Ejecutar el query de tiempos muertos: `supabase.from('downtime_records').select('*')`.
- [ ] Renderizar las tarjetas de los equipos y la tabla de historial de fallas con estos datos reales.

### D. Página de HSE (`src/app/dashboard/hse/page.tsx`)
- [ ] Ejecutar el query: `supabase.from('checklists').select('*')`.
- [ ] Mapear los datos de las inspecciones en las alertas visuales y la tabla de auditorías.

---

## 2. App de Campo PWA (Offline-First con Dexie)
*El objetivo aquí es capturar la información que el usuario ingresa en los formularios de la App y guardarlos en IndexedDB para que el motor de sincronización (ya creado) los envíe a Supabase.*

### A. Actualizar Esquema Local (`src/lib/db/local.ts`)
- [ ] Declarar las nuevas tablas en Dexie si es necesario, o reutilizar la cola generica `syncQueue`.
- [ ] Asegurarte de que la cola de sincronización sepa inyectar los datos en las tablas `explosive_records` y `checklists` de Supabase.

### B. Formulario de Explosivos (`src/app/app/explosivos/page.tsx`)
- [ ] En el botón "Guardar Consumo", reemplazar el `console.log()` o el alert temporal por una llamada a `addToSyncQueue('explosive_records', 'insert', localId, payload)`.
- [ ] Redirigir o mostrar un estado de "Guardado Localmente" (puedes usar la misma lógica que hicimos en `app/reporte/page.tsx`).

### C. Formulario Checklist HSE (`src/app/app/checklist/page.tsx`)
- [ ] Almacenar en el estado local cada uno de los checks (Neumáticos, Frenos, Luces).
- [ ] En el botón "Firmar y Guardar", ejecutar `addToSyncQueue('checklists', 'insert', localId, payload)`.

---

## 3. Manejo de Sesión (Importante)
- **Problema actual:** La App Offline necesita un ID de usuario real (`reported_by`) para que Supabase acepte los inserts (políticas RLS y Foreign Keys).
- **Solución a implementar:** En la PWA, al momento de hacer el Login inicial (con internet), guarda el UUID del usuario logueado en LocalStorage o en el estado de Zustand, para que luego, cuando se generen reportes offline, se inyecte ese UUID real en el campo `reported_by` del payload.
