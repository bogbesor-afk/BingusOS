-- BingusOS: add "The Strongest" (Club The Strongest, La Paz, Bolivia)
-- yellow/black/white palette as a new accent theme, and make it the
-- active default. Run this once in the Supabase SQL Editor for this project.

alter table user_settings drop constraint if exists user_settings_accent_color_check;

update user_settings set accent_color = 'thestrongest';

alter table user_settings
  add constraint user_settings_accent_color_check
  check (accent_color in ('hysteric', 'erd', 'supreme', 'nofaith', 'stussy', 'thestrongest'));

alter table user_settings alter column accent_color set default 'thestrongest';
