-- Update 2: publish year, and one full-length audio file per book. Run once in Supabase SQL Editor.
alter table public.books add column if not exists pub_year int, add column if not exists full_audio_path text;
update public.books set pub_year=v.y from (values('alice',1865),('sherlock',1891),('pride',1813),('blackbeauty',1877),('kabuliwala',1892),('postmaster',1891),('devdas',1917)) as v(id,y) where books.id=v.id and books.pub_year is null;
