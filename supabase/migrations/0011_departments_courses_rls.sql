create policy "admins can manage departments in their org"
  on public.departments for all
  using (public.is_admin() and organization_id = public.current_org())
  with check (public.is_admin() and organization_id = public.current_org());

create policy "admins can manage courses in their org"
  on public.courses for all
  using (public.is_admin() and organization_id = public.current_org())
  with check (public.is_admin() and organization_id = public.current_org());
