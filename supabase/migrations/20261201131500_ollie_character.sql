-- Préserver le titre des joueurs qui avaient déjà complété les cinq pièces des quais.
insert into public.user_items (user_id, shop_item_id, price_paid)
select collected.user_id, title.id, 0
from public.user_items collected
join public.shop_items docks on docks.id = collected.shop_item_id and docks.item_key = 'eq_depart_quais'
join public.shop_items title on title.item_key = 'eq_depart_album'
where not exists (select 1 from public.shop_items where item_key = 'eq_depart_ollie')
on conflict (user_id, shop_item_id) do nothing;

insert into public.shop_items
  (item_key, item_type, name, description, image_url, color_theme, price_gold, required_level,
   display_order, collection_key, is_public, is_active, is_collection_reward)
values
  ('eq_depart_ollie', 'avatar', 'Ollie, l’éclaireuse des quais',
   'Cette petite chihuahua repère les lettres sur les quais, accompagne la troupe du théâtre et donne un coup de patte au café du port.',
   '/art/personnages/ollie-visage.webp', 'amber', 35, 2, 106, 'depart', true, true, false)
on conflict (item_key) do nothing;

update public.shop_items
set description = 'Le titre de celles et ceux qui ont complété l’album des quais.', updated_at = now()
where item_key = 'eq_depart_album'
  and description is distinct from 'Le titre de celles et ceux qui ont complété l’album des quais.';
