-- Permite promover una cuenta recién creada sin correo personal a administrador.
-- La cuenta se crea primero mediante el flujo seguro existente admin-manage-user,
-- que genera login_code y contraseña temporal; esta función solo asigna el rol.
create or replace function public.promote_no_email_user_to_admin(p_login_code text)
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

  if p_login_code is null or length(trim(p_login_code)) < 4 then
    raise exception 'Código inicial inválido.';
  end if;

  select id
    into target_user_id
    from public.profiles
   where login_code = trim(p_login_code)
     and role = 'operator'
     and has_personal_email = false
   for update;

  if target_user_id is null then
    raise exception 'No se encontró una cuenta nueva sin correo para promover.';
  end if;

  update public.profiles
     set role = 'admin',
         status = 'approved'
   where id = target_user_id;

  return jsonb_build_object('success', true, 'user_id', target_user_id);
end;
$$;

revoke all on function public.promote_no_email_user_to_admin(text) from public;
grant execute on function public.promote_no_email_user_to_admin(text) to authenticated;
