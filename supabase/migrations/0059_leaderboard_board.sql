-- 0059: a leaderboard every signed-in student can actually see.
--
-- leaderboard_v is security_invoker, so it runs under the student's own RLS:
-- profiles and attempts only show their own rows, and each student saw a
-- board of one. leaderboard_board() reads the view as the owner and hands
-- back only what the board shows -- name, avatar, stats, rank -- plus an
-- is_me flag. No user id leaves the database: row_key is a per-call
-- position, not an identifier.
--
-- * Signed-in callers only; anon gets nothing.
-- * Top p_limit rows (capped at 200), plus the caller's own row when they
--   rank below the cut, so "your rank" always shows.
-- * total = how many students are ranked, for "#4 of 120".

create or replace function public.leaderboard_board(p_limit integer default 50)
returns table (
  row_key      text,
  name         text,
  avatar_url   text,
  tests_taken  integer,
  avg_pct      numeric,
  best_pct     numeric,
  avg_accuracy numeric,
  rank         integer,
  is_me        boolean,
  total        integer
)
language sql
stable security definer
set search_path = public
as $$
  with b as (
    select l.*,
           row_number() over (order by l.rank, l.tests_taken desc, l.student_id) as pos,
           count(*) over () as n
    from public.leaderboard_v l
    where auth.uid() is not null
  )
  select 'r' || b.pos,
         b.name, b.avatar_url, b.tests_taken, b.avg_pct, b.best_pct, b.avg_accuracy, b.rank,
         b.student_id = auth.uid(),
         b.n::integer
  from b
  where b.pos <= least(greatest(coalesce(p_limit, 50), 1), 200)
     or b.student_id = auth.uid()
  order by b.pos;
$$;

revoke execute on function public.leaderboard_board(integer) from public, anon;
grant execute on function public.leaderboard_board(integer) to authenticated;
