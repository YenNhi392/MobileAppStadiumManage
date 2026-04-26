import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Kich hoat doc file .env
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL as string;
const supabaseKey = process.env.SUPABASE_KEY as string;

// Bao loi neu thieu 2 bien moi truong
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Thieu bien moi truong SUPABASE_URL hoac SUPABASE_KEY trong file .env!",
  );
}

// Tao cau noi den Supabase
const supabase = createClient(supabaseUrl, supabaseKey);

// Export supabase de cac file model goi su dung
export default supabase;
