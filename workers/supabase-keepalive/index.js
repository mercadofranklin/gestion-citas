const SUPABASE_URL = "https://diofiallojsdsdegvavj.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpb2ZpYWxsb2pzZHNkZWd2YXZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3ODk4MzksImV4cCI6MjA5ODM2NTgzOX0.eGma05kfrKs6e_rnagoar7Jfe4PSMCAsI5nvjUukEjU";

export default {
  async scheduled(event, env, ctx) {
    const start = Date.now();
    console.log(`[keepalive] Ping started at ${new Date().toISOString()}`);

    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/dependencies?select=id&limit=1`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );

      const elapsed = Date.now() - start;
      console.log(`[keepalive] Supabase responded ${res.status} in ${elapsed}ms`);

      if (!res.ok) {
        const body = await res.text();
        console.error(`[keepalive] Unexpected response: ${res.status} - ${body}`);
        throw new Error(`Supabase returned ${res.status}`);
      }

      console.log("[keepalive] Ping successful");
    } catch (err) {
      console.error(`[keepalive] Ping failed: ${err.message}`);
      throw err;
    }
  },

  async fetch(request, env, ctx) {
    return new Response(
      JSON.stringify({ status: "ok", message: "Supabase keepalive worker is running" }),
      { headers: { "Content-Type": "application/json" } }
    );
  },
};
