import supabase from "./config/supabase.config";

async function run() {
  const { data, error } = await supabase.from('quydinh').select('*');
  console.log("QuyDinh:", data, error);
  const { data: d2, error: e2 } = await supabase.from('thamso').select('*');
  console.log("ThamSo:", d2, e2);
}

run();
