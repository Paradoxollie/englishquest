-- Renomme Nora en Laura dans le catalogue officiel (conserve `item_key = 'eq_enquete_nora'` et les URLs d'assets existantes).
update public.shop_items
set
  name = 'Laura, l’apothicaire',
  description = 'Fioles botaniques et tablier d’atelier, Laura concocte les meilleures potions d’anglais dans la serre secrète.'
where item_key = 'eq_enquete_nora';
