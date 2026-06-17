# Entregable

## 2. Funcionalidades implementadas y pendientes

### Implementadas

- Creación y listado de clientes.
- Creación y listado de contratos asociados a clientes.
- Creación y listado de cobros de arriendo por contrato (`Collection`), en CLP o UF.
- Creación y listado de movimientos bancarios (`BankMovement`) asociados a clientes.
- Conciliación manual de un movimiento bancario contra uno o más cobros.
- Soporte para pagos parciales.
- Soporte para pagos en UF usando UF fija de `$40.000`.
- Cálculo de estado de cobro: `pendiente`, `parcial`, `pagado`.
- Cálculo de monto pagado y pendiente en CLP y en la moneda original del cobro.
- Registro del detalle de pagos aplicados a cada cobro.
- Cálculo de saldo a favor del cliente cuando existe sobrepago.
- Validación para impedir conciliar pagos y cobros de clientes distintos.
- Validación para impedir asignar más que el saldo disponible del movimiento bancario.
- API REST con endpoints para clientes, contratos, cobros, movimientos y conciliaciones.
- Frontend dividido en tres vistas: histórico, datos base y conciliación.
- Formato chileno para montos CLP y UF.
- Loading y manejo básico de errores en frontend.

### Pendientes

- Edición o reversa de conciliaciones.
- Consumo automático del saldo a favor en cobros futuros.
- Bloqueo de cobros duplicados por contrato y mes.
- Autenticación, roles y permisos.
- Importación masiva de movimientos bancarios.
- Conciliación automática por glosa, monto o reglas.
- Modelo completo de contrato con propiedad, vigencia, estado o reajustes.
- Auditoría detallada de cambios y conciliaciones.
- Paginación, filtros avanzados y búsqueda.
- Tests end-to-end del frontend.

## 3. Flujo de datos end-to-end

El flujo parte en el frontend Next.js, donde el usuario registra clientes, contratos, cobros y movimientos bancarios. Las llamadas HTTP se centralizan en `api.ts`, usando `NEXT_PUBLIC_API_URL` para comunicarse con la API Django.

En el backend, Django REST Framework recibe los datos, valida los payloads y persiste la información en PostgreSQL. Los cobros se guardan como `Collection`, los pagos bancarios como `BankMovement`, y la conciliación se registra mediante `PaymentAllocation`.

Cuando el usuario concilia, el frontend envía un `bank_movement_id` junto a una lista de cobros y montos asignados en CLP. El backend valida que todos los cobros pertenezcan al mismo cliente del movimiento bancario, verifica que exista saldo disponible, crea las asignaciones en una transacción y calcula si hubo sobrepago.

Si el monto asignado supera lo pendiente de un cobro, el excedente se acumula en `Client.saldo_a_favor`. Luego el frontend refresca los datos y muestra el cobro actualizado como pendiente, parcial o pagado, junto con el detalle de qué movimiento lo pagó.

## 4. Supuestos y preguntas

### Supuestos tomados

- `Client` representa al cliente que paga y acumula saldo a favor.
- `Contract` pertenece a un cliente y funciona como puente entre cliente y cobros.
- `Collection` representa un cobro mensual asociado a un contrato.
- `BankMovement` representa dinero recibido en CLP y se asocia manualmente a un cliente al crearlo.
- `PaymentAllocation` representa la decisión manual de asignar un pago a uno o más cobros.
- Todo monto asignado en una conciliación se guarda en CLP.
- Para cobros en UF se usa una UF fija de `$40.000`.
- El estado del cobro se calcula dinámicamente; no se guarda como campo persistente.
- El saldo a favor vive en `Client.saldo_a_favor`; no se creó un modelo separado de saldo.
- El saldo a favor se incrementa cuando se sobrepaga un cobro, pero no se consume automáticamente todavía.
- La glosa bancaria no es fuente de verdad para identificar al cliente.
- El usuario operativo selecciona manualmente el cliente del movimiento bancario.
- `mes_cobro` se guarda como fecha; por convención se usa el primer día del mes.
- No se implementó autenticación porque el README no la solicita.

### Preguntas para producto antes de producción

- ¿El saldo a favor debe aplicarse automáticamente a cobros futuros o requiere acción manual?
- ¿Se debe permitir revertir o editar una conciliación ya registrada?
- ¿Debe existir historial auditable de cambios en cobros, pagos y conciliaciones?
- ¿Un contrato puede tener más de un cobro para el mismo mes?
- ¿Debemos bloquear duplicados por `contract_id + mes_cobro`?
- ¿Qué datos reales debe tener un cliente además del nombre?
- ¿Qué datos reales debe tener un contrato: propiedad, fecha de inicio, fecha de término, estado, moneda base?
- ¿Cómo se identifica el cliente de un movimiento bancario en operación real?
- ¿La UF debe seguir siendo fija o debe obtenerse por fecha desde una fuente oficial?
- ¿Los saldos a favor vencen, se devuelven o se arrastran indefinidamente?
- ¿Se requiere conciliación automática o sugerencias de conciliación?
- ¿Se deben importar movimientos desde archivos bancarios o integraciones externas?
- ¿Qué roles de usuario existirán y quién puede crear, conciliar o revertir pagos?
