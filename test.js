require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
async function test() {
  let { data: users } = await supabase.from('users').select('*').limit(5);
  console.log("Users:", users);
  let { data: msgs } = await supabase.from('messages').select('*').limit(5);
  console.log("Messages:", msgs);
}
test();
