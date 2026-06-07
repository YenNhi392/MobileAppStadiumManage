import supabase from "./config/supabase.config";

async function run() {
  const { data, error } = await supabase.rpc('get_thamso_columns');
  console.log("ThamSo columns:", data, error);
}

run();
