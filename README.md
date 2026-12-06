# MADAR | عالم الأحجار
موقع ثابت (HTML/CSS/JS) متصل بـ Supabase. بدون بناء ولا npm.

## النشر على GitHub Pages
1. أنشئ مستودعًا جديدًا على GitHub وارفع كل محتويات هذا المجلد.
2. Settings ← Pages ← Source: Deploy from a branch ← main ← / (root).
3. في Supabase: Authentication ← URL Configuration، وأضف رابط الموقع (https://USER.github.io/REPO/) في Site URL وRedirect URLs.
4. فعّل Leaked Password Protection من Authentication ← Providers ← Email.

المفتاح داخل assets/app.js هو publishable key (آمن للواجهة). لا تضع service_role هنا أبدًا.
