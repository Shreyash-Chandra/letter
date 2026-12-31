# A letter for you

## Try it
Unzip, then open `index.html`. Open `admin.html` to edit. This is **demo mode**:
edits stay in that one browser, and `admin.html` has no password.

## Put it online properly (needed before you share it)
In demo mode the other person will NOT see your edits or unlocks. To fix that:

1. Create a free project at supabase.com.
2. SQL Editor: paste all of `supabase/schema.sql` and run it.
3. Authentication -> Users -> Add user: your email and a strong password.
4. SQL Editor: run the last (commented) line of `schema.sql` with your email.
5. Copy the Project URL and the publishable (or anon) key into `js/config.js`.
6. Upload the whole folder to Netlify, Vercel or GitHub Pages.

Your letter is at `/index.html`; your desk is at `/admin.html` (sign in there).
Send only the main link. Even someone who finds `admin.html` cannot read locked
postcards or change anything without your password.

## Good to know
- Postcards 4-6 never unlock by date. Only the "Unlock now" button does it.
- Text you typed in demo mode does not move to Supabase. Write your real letters after step 5.
- Postcards 1-3 are written into the code, so anyone with your link (or your code) can read them.
  Keep any GitHub repo private. Never type postcards 4-6 into the code; add them in the admin page
  after connecting Supabase.
