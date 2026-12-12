-- Update 3: narrator credit and total length (minutes) per book, shown on the book page. Run once in Supabase SQL Editor.
alter table public.books add column if not exists narrator text, add column if not exists duration_min int;
