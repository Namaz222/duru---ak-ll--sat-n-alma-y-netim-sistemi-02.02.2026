
import { createClient } from '@supabase/supabase-js';

// Using the project credentials provided in the request to ensure initialization.
const supabaseUrl = 'https://vpothokfiuqozikwuqzj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwb3Rob2tmaXVxb3ppa3d1cXpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NTcxMTgsImV4cCI6MjA4NTUzMzExOH0.XleUFkUpe4u4aTvqB5iU5MddCpp5mV4yVvh-vEPQ9q4';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase credentials missing. Check supabase.ts configuration.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Transaction Mode (Port 6543) is an infrastructure setting in the Supabase Dashboard
// and does not require a different URL structure for the @supabase/supabase-js client.
