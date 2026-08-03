// supabaseClient.js
// Creates one shared Supabase client for the whole site.
// Must be loaded AFTER the Supabase CDN script and BEFORE app.js on every page:
//
//   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//   <script src="supabaseClient.js"></script>
//   <script src="app.js"></script>
//
// The anon/public key below is safe to expose in frontend code — it has no
// power on its own. Access is actually controlled by the Row Level Security
// (RLS) policies defined in schema.sql. Never put the "service_role" key
// anywhere in this file or any other browser-facing code.

const SUPABASE_URL = 'https://fcylzerkxyaiafcosgow.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZjeWx6ZXJreHlhaWFmY29zZ293Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MDAyMDcsImV4cCI6MjEwMDQ3NjIwN30.sZYeRHnJqlSWwLpLxqYZcRBVZYztGwonnlrFHTgs_9c';

// Named "sb" (not "supabase") so it never collides with the global
// `supabase` object the CDN script itself attaches to `window`.
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
