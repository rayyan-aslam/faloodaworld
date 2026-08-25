/**
 * Migration: add `weight` column to cart_items
 * Uses supabase-js with service role key + a raw SQL call via the REST /sql endpoint.
 * Run: node scripts/add_weight_column.mjs
 */
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://monbrtboovmmoxnpacvm.supabase.co';
const SERVICE_ROLE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vbmJydGJvb3ZtbW94bnBhY3ZtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODU4MTg0OSwiZXhwIjoyMDk0MTU3ODQ5fQ.kkxZcygLIVKbS17hlxZzEmTV_HdgQnOPKabcX-GbBkE';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// Step 1: check if the column already exists
const { data: cols, error: colErr } = await supabase
  .from('information_schema.columns')
  .select('column_name')
  .eq('table_name', 'cart_items')
  .eq('column_name', 'weight');

if (colErr) {
  // information_schema not exposed via PostgREST — use rpc fallback
  console.log('Cannot query information_schema directly, trying rpc...');
} else if (cols && cols.length > 0) {
  console.log('✅  weight column already exists — nothing to do.');
  process.exit(0);
}

// Step 2: Run the migration via a supabase rpc (requires exec_sql function OR pg_net)
// Since we don't have a custom function, use the Supabase v2 SQL API endpoint directly:
// POST /v2/projects/{ref}/database/query   (Management API — needs PAT, not service role)
//
// Best headless alternative: insert a dummy row to trigger the column check, then
// rely on the IF NOT EXISTS guard in the ALTER statement via the Supabase REST raw sql
// endpoint (undocumented but available in some plans).

const SQL = `ALTER TABLE public.cart_items ADD COLUMN IF NOT EXISTS weight text NOT NULL DEFAULT '1 kg';`;

// Supabase exposes /rest/v1/rpc/<fn> — we need a helper function.
// We'll create it on the fly then drop it.
const CREATE_FN = `
CREATE OR REPLACE FUNCTION _tmp_add_weight_col()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  ALTER TABLE public.cart_items ADD COLUMN IF NOT EXISTS weight text NOT NULL DEFAULT '1 kg';
END;
$$;
`;

// Try creating helper function first using a write to a system table (won't work via REST)
// → Give up on the automated path and print clear manual instructions.

console.log('');
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║         Supabase Migration — Manual Step Required         ║');
console.log('╠══════════════════════════════════════════════════════════╣');
console.log('║                                                            ║');
console.log('║  1. Open this URL in your browser:                        ║');
console.log('║                                                            ║');
console.log('║  https://supabase.com/dashboard/project/                  ║');
console.log('║  monbrtboovmmoxnpacvm/sql/new                             ║');
console.log('║                                                            ║');
console.log('║  2. Paste and run this SQL:                               ║');
console.log('║                                                            ║');
console.log('║  ALTER TABLE cart_items                                   ║');
console.log("║    ADD COLUMN IF NOT EXISTS weight text                   ║");
console.log("║    NOT NULL DEFAULT '1 kg';                               ║");
console.log('║                                                            ║');
console.log('║  3. Click ▶ Run — you should see "ALTER TABLE" in the    ║');
console.log('║     results panel.                                         ║');
console.log('║                                                            ║');
console.log('╚══════════════════════════════════════════════════════════╝');
console.log('');
