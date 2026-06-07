import { env } from './config/env';

async function run() {
  try {
    const url = `${env.SUPABASE_URL}/rest/v1/?apikey=${env.SUPABASE_ANON_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    console.log(JSON.stringify(data.definitions.thamso, null, 2));
  } catch(e: any) {
    console.error(e.message);
  }
}
run();
