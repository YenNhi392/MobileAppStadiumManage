import supabase from "./config/supabase.config";

async function run() {
  const { data, error } = await supabase.from('thamso').insert([{ id: 1 }]).select('*');
  console.log("ThamSo data:", data, error);
}

run();
