require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function seed() {
  console.log("Seeding chat demo data...");

  // Create a school
  const { data: school, error: schoolErr } = await supabase.from('schools').insert({
    name: 'Orbitus Vanguard Academy',
    slug: 'ova1',
    address: 'Space Sector 4'
  }).select().single();
  
  if (schoolErr) { console.log(schoolErr); return; }

  // Create users
  const usersToInsert = [
    { school_id: school.id, full_name: "Dr. Sarah Jenkins", role: "teacher", email: "sarah@orbitus.edu" },
    { school_id: school.id, full_name: "Prof. Alan Turing", role: "teacher", email: "alan@orbitus.edu" },
    { school_id: school.id, full_name: "Rajesh K.", role: "driver", email: "rajesh@orbitus.edu" },
    { school_id: school.id, full_name: "John Doe", role: "student", email: "john@orbitus.edu" }
  ];

  const { data: users, error: userErr } = await supabase.from('users').insert(usersToInsert).select();
  if (userErr) { console.log(userErr); return; }

  const drSarah = users.find(u => u.full_name === "Dr. Sarah Jenkins");
  const johnDoe = users.find(u => u.full_name === "John Doe");

  // Create messages between John Doe and Dr. Sarah
  const messagesToInsert = [
    { school_id: school.id, channel: "direct", sender_id: drSarah.id, recipient_id: johnDoe.id, body: "Good morning! Did you understand the Newton's Third Law concepts we covered?", is_read: true },
    { school_id: school.id, channel: "direct", sender_id: johnDoe.id, recipient_id: drSarah.id, body: "Yes ma'am, but I had a quick doubt about action-reaction pairs on different bodies.", is_read: true },
    { school_id: school.id, channel: "direct", sender_id: drSarah.id, recipient_id: johnDoe.id, body: "Great question. Remember, they act on two different bodies, which is why they don't cancel each other out.", is_read: true },
    { school_id: school.id, channel: "direct", sender_id: drSarah.id, recipient_id: johnDoe.id, body: "Don't forget the assignment due tomorrow.", is_read: false }
  ];

  const { error: msgErr } = await supabase.from('messages').insert(messagesToInsert);
  if (msgErr) { console.log(msgErr); return; }

  console.log("Seeding complete! You can now use the Chat with real data.");
}

seed();

