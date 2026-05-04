import supabase from "../../config/supabase.config";

export const getDanhSachCoSoCustomer = async () => {
  return await supabase
    .from("coso")
    .select("macs, tencs, diachi, hinhanh")
    .eq("trangthai", "Hoạt động")
    .eq("is_delete", 0);
};
