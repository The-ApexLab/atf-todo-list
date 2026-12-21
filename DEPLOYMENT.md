# Deployment guide

1. Create a dedicated Supabase project for this warmup. Do not reuse or overwrite the HealthNet AI database.
2. Open the Supabase SQL Editor and run the complete contents of supabase/schema.sql.
3. In Authentication → URL Configuration, set the Site URL to your Vercel production URL and add the production URL plus /auth/callback to Redirect URLs.
4. Import The-ApexLab/atf-todo-list into Vercel as a Next.js project.
5. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to Vercel Production and Preview environment variables, then redeploy.
6. Test account creation, email confirmation if enabled, sign-in, task creation/edit/completion/deletion, and user-to-user task isolation.

Never add the Supabase secret/service-role key to a NEXT_PUBLIC_ variable. The repository includes app code and SQL; a dedicated Supabase project and its credentials must be configured before persistence can work.