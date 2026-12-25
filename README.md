# socially — Instagram uslubidagi MVP

React, Vite, Tailwind CSS va Supabase bilan qurilgan, mobil qurilmalarga mos ijtimoiy feed prototipi.

## Ishga tushirish

1. Node.js 20.19+ yoki 22.12+ o‘rnating.
2. Supabase loyihasi yarating va Project URL hamda anon/publishable key qiymatlarini oling.
3. `.env.example` faylidan `.env` nusxa yarating va faqat `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` maydonlarini to‘ldiring. **Service Role Key'ni frontendga yoki `.env` ichidagi VITE_ qiymatga hech qachon qo‘ymang.**
4. Supabase Dashboard → SQL Editor oynasida `supabase/schema.sql` faylini ishga tushiring.
5. Loyihada `npm install`, keyin `npm run dev` buyrug‘ini bajaring.
6. Production bundle uchun `npm run build` bajaring.

Supabase Auth sozlamalarida email/password provider yoqilgan bo‘lishi kerak. Email confirmation yoqilgan bo‘lsa, ro‘yxatdan o‘tgach foydalanuvchi emailini tasdiqlaydi. Profil yaratish triggeri auth user yaratilishi bilan ishlaydi.

## MVP imkoniyatlari

- Supabase email/password ro‘yxatdan o‘tish, kirish, session va chiqish
- Himoyalangan feed, eng yangi postlar birinchi
- Rasm tanlash, preview va 8 MB JPG/PNG/WebP validatsiyasi; Supabase Storage'ga yuklash
- Like/unlike, komment qo‘shish/o‘chirish, Web Share API yoki clipboard fallback
- Saqlash va Saved sahifasi, Explore, foydalanuvchi profili va profil tahriri
- Loading, error va empty-state UI; demo/seed ma’lumotlari yo‘q

## Muhim xavfsizlik ogohlantirishi

`supabase/schema.sql` MVP talabiga binoan **profiles, posts, likes, comments, saved_posts jadvallarida RLS yoqmaydi**. Shuning uchun Supabase anon key bilan REST API'ga kiruvchi istalgan shaxs ushbu jadvallarni o‘qishi/o‘zgartirishi mumkin. Anon key sir emas va bunday holatda autentifikatsiya o‘zi jadvallarni himoya qilmaydi. Buni faqat lokal/test ma’lumotlari bilan ishlating; internetga chiqarishdan yoki haqiqiy foydalanuvchi ma’lumotini kiritishdan **oldin** RLS yoqing, `auth.uid()` asosidagi SELECT/INSERT/UPDATE/DELETE policy'larni sinang va anon rolining grantlarini tekshiring. Storage fayllari uchun esa SQL alohida policy qo‘shadi: ommaviy o‘qish va faqat o‘z UUID papkasiga autentifikatsiyalangan yuklash/o‘chirish.

## Tuzilma

- `src/pages` — auth, feed, Explore, create, profile, saved va post detail sahifalari
- `src/components` — navigatsiya, post, komment, avatar va feedback komponentlari
- `src/services` — Supabase auth, post, profile va komment amallari
- `src/context` — auth session/profil konteksti
- `supabase/schema.sql` — jadvallar, FK/unique/index, profile trigger va storage sozlamalari

Hozircha follow, stories, DM, notifications, reels, realtime va admin panel kiritilmagan.
