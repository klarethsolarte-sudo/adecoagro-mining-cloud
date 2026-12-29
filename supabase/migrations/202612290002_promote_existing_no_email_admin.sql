-- Promueve una cuenta existente sin correo personal a administrador por su UUID.
-- Solo un administrador autenticado puede ejecutar esta función.
create or replace function public.promote_no_email_user_to_admin_by_id(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Acesso restrito ao administrador.';
  end if;

  if p_user_id is null then
    raise exception 'ID de usuario inválido.';
  end if;

  select id
    into target_user_id
    from public.profiles
   where id = p_user_id
     and role = 'operator'
     and has_personal_email = false
   for update;

  if target_user_id is null then
    raise exception 'No se encontró una cuenta de operador sin correo personal.';
  end if;

  update public.profiles
     set role = 'admin',
         status = 'approved'
   where id = target_user_id;

  return jsonb_build_object('success', true, 'user_id', target_user_id);
end;
$$;

revoke all on function public.promote_no_email_user_to_admin_by_id(uuid) from public;
grant execute on function public.promote_no_email_user_to_admin_by_id(uuid) to authenticated;
