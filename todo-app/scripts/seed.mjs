// Creates the judges' test account with sample data.  Run: npm run seed
import { createClient } from '@supabase/supabase-js';

const email = process.env.SEED_EMAIL || 'judge@example.com';
const password = process.env.SEED_PASSWORD || 'JudgePass123!';
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) { console.error(error.message); process.exit(1); }
const user_id = data.user.id;

const { data: list } = await admin.from('lists').insert({ user_id, name: 'Weekend plans' }).select().single();
await admin.from('items').insert([
  ['Buy groceries', true], ['Book dentist appointment', false], ['Call mum', false],
  ['Fix bike tyre', true], ['Plan Sunday lunch', false],
].map(([text, done]) => ({ user_id, list_id: list.id, text, done })));
console.log(`Seeded ${email} / ${password}`);
