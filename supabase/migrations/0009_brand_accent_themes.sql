-- BingusOS: swap the generic pink/green/blue/orange accent presets for
-- designer-brand-inspired palettes (Hysteric Glamour, ERD, Supreme, No
-- Faith, Stussy). Run this once in the Supabase SQL Editor for this project.

-- Drop the old constraint FIRST - otherwise the update below (writing the
-- new 'hysteric' value) gets rejected by the old pink/green/blue/orange-only
-- constraint before we ever get a chance to replace it.
alter table user_settings drop constraint if exists user_settings_accent_color_check;

update user_settings
set accent_color = 'hysteric'
where accent_color not in ('hysteric', 'erd', 'supreme', 'nofaith', 'stussy');

alter table user_settings
  add constraint user_settings_accent_color_check
  check (accent_color in ('hysteric', 'erd', 'supreme', 'nofaith', 'stussy'));

alter table user_settings alter column accent_color set default 'hysteric';
