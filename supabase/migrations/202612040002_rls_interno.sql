-- Defensa adicional para tablas internas. No tienen políticas ni permisos para clientes.
begin;
alter table private.administradores enable row level security;
alter table private.bloques_reserva enable row level security;
alter table private.auditoria_admin enable row level security;
commit;
