-- Two more cities: Liverpool and London (enum values are added, never removed).
alter type public.city add value if not exists 'liverpool' after 'manchester';
alter type public.city add value if not exists 'london' after 'liverpool';
