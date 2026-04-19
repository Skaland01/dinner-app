#!/usr/bin/env node
/**
 * Oppretter en testbruker i Supabase Auth (krever service role — ikke i appen).
 *
 * 1. Supabase Dashboard → Settings → API → kopier service_role (hemmelig).
 * 2. Kjør (bytt inn nøkkel eller legg SUPABASE_SERVICE_ROLE_KEY i .env):
 *
 *    SUPABASE_SERVICE_ROLE_KEY="din-service-role" node scripts/create-test-user.mjs
 *
 * Valgfritt:
 *    TEST_EMAIL=test@example.com TEST_PASSWORD="minst6tegn" TEST_DISPLAY_NAME="Test" node scripts/create-test-user.mjs
 */

import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const email = process.env.TEST_EMAIL ?? 'test@matplan.local';
const password = process.env.TEST_PASSWORD ?? 'MatPlanTest2026!';
const displayName = process.env.TEST_DISPLAY_NAME ?? 'Test Bruker';

if (!url?.trim()) {
  console.error('Mangler EXPO_PUBLIC_SUPABASE_URL (eller SUPABASE_URL).');
  process.exit(1);
}
if (!serviceKey?.trim()) {
  console.error(
    'Mangler SUPABASE_SERVICE_ROLE_KEY. Hent den under Supabase → Settings → API (service_role). Ikke commit denne nøkkelen.'
  );
  process.exit(1);
}
if (password.length < 6) {
  console.error('Passord må ha minst 6 tegn (Supabase-krav).');
  process.exit(1);
}

const supabase = createClient(url.trim(), serviceKey.trim(), {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email: email.trim(),
  password,
  email_confirm: true,
  user_metadata: { display_name: displayName },
});

if (error) {
  console.error('Feil:', error.message);
  process.exit(1);
}

console.log('Testbruker opprettet:');
console.log('  E-post:', data.user.email);
console.log('  Passord:', password);
console.log('  Visningsnavn:', displayName);
