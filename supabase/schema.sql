-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

create table public.postcards (
  id        int primary key check (id between 1 and 6),
  title     text not null default '',
  card_date text not null default '',
  subtitle  text not null default '',
  body      text not null default '',
  signoff   text not null default '',
  photo     text not null default '' check (length(photo) < 2000000),
  locked    boolean not null default false
);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.postcards enable row level security;
alter table public.admins enable row level security;   -- no policies: unreadable from the website

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create policy "admin reads"   on public.postcards for select to authenticated using (public.is_admin());
create policy "admin updates" on public.postcards for update to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, update on public.postcards to authenticated;

-- The only thing visitors can call. Locked postcards come back with just number and date.
create or replace function public.get_letter()
returns setof public.postcards language sql stable security definer set search_path = '' as $$
  select id,
         case when locked then '' else title end,
         card_date,
         case when locked then '' else subtitle end,
         case when locked then '' else body end,
         case when locked then '' else signoff end,
         case when locked then '' else photo end,
         locked
  from public.postcards
  order by id;
$$;

revoke all on function public.get_letter() from public;
grant execute on function public.get_letter() to anon, authenticated;

insert into public.postcards (id, title, card_date, subtitle, body, signoff, locked) values
  (1, 'The Day We Matched', '23rd November 2026', '', 'I remember the exact moment we matched, 23rd November, at around 3:30 PM. I was procrastinating getting ready for college because I had to go meet my teacher, and for once, my procrastination ended up being one of the best possible outcomes.

With you, things never felt like trying too hard. Or am I being weird? Everything just went so smoothly, and we got unexpectedly close in no time. I could never have imagined that I''d be writing letters for you by the end of the year, but here I am, lol.

We called on the very second day of knowing each other, and our first-ever call lasted 1.5 hours. I still remember you walking on the terrace in the cold while talking to me. Even though we barely knew each other back then, we somehow felt comfortable enough to talk for that long.

Time passes by so fast whenever I''m talking to you. We video call for hours every day, and to me, every day feels like today we can break our previous record.

Thank you for being you. Thank you for letting me be me. I''m sorry for overwhelming you with all of this, but I hope it gives you a good start to the year.

Thank you for believing in me, and for being my luck.

You''re awesome.', '', false),
  (2, 'Our Little World', '7th December 2026', '', '7th December.

I wish I could have seen your live facial reaction that day when you first saw our little virtual world. Our first date, maybe?

Now that I''m writing all of this, I feel like I''ve overwhelmed you A LOT of times. But I honestly loved sitting on that rock on top of a hill and watching the sunset in front of us that day.

You''re the only person I''ve put SO MUCH effort into without ever feeling like I did it for nothing. Thank you for that.

I hope we get to hang out and watch the sunset with fireworks and a campfire in our world again.

And hopefully, someday, we get to do all of this for real too.', '', false),
  (3, 'No Rushing', '', '', 'I understand that coming out of a relationship that lasted 5 years must not be easy, especially when all of this is happening less than two months after your breakup. I never once thought things would be easy for us, and well, they aren''t.

At times, I feel like you''re distancing yourself from me, and I HATE when that happens. Not because I expect you to be available all the time, but because I genuinely enjoy having you around.

I don''t want you to think of me as just a "potential partner". I want to be more than that. I want to be your friend, someone you can trust with all your emotions, someone you can talk to without having to worry that being vulnerable with me will make you lose me.

I was well aware of what I was signing up for, and I''m still here. I am genuinely excited to meet you and hopefully show you the kind of love and kindness you might not have received in the last five years (Sorry, maybe).

More than anything, I want you to be happy and to realise that you deserve so much more than you sometimes give yourself credit for. I want to give you the things you''ve been missing, but I also want you to feel comfortable enough to let me.

I don''t want us to rush anything. Let time eventually heal what needs to be healed and let things fall into place for us.

And please, don''t ever think that you''re wasting my time. If anything, you''re teaching me how to be a good partner even without being my partner (yet), and how to be a better human being in general.

I know I say a lot of things, and sometimes probably too much, but I genuinely mean them.

I need you in my life, and I hope you want me in yours too.', '', false),
  (4, 'A Fourth Secret',     '7 January',  '', '', 'Yours',         true),
  (5, 'A Fifth Whisper',     '8 January',  '', '', 'Yours',         true),
  (6, 'The Last Page',       '10 January', '', '', 'Yours, always', true);

-- AFTER creating your user (Authentication -> Users -> Add user), run this with your email:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
