import supabase from "../../config/supabase.config";

export interface ICoso {
  macs: string;
  tencs: string;
  hotline: string;
  diachi: string;
  trangthai: string;
}

// Lay danh sach
export const getAllCoso = async () => {
  // Supabase auto query roi retrun data hoac error
  const { data, error } = await supabase
    .from("coso")
    .select("*")
    .eq("is_delete", 0);

  if (error) throw error;
  return data;
};

// Them moi
export const createCoso = async (coso: ICoso) => {
  const { data, error } = await supabase.from("coso").insert([coso]);

  if (error) throw error;
  return data;
};

// Cap nhat
export const updateCoso = async (maCS: string, coso: Partial<ICoso>) => {
  const { data, error } = await supabase
    .from("coso")
    .update(coso)
    .eq("macs", maCS);

  if (error) throw error;
  return data;
};

// Xoa
export const deleteCoso = async (maCS: string) => {
  const { data, error } = await supabase
    .from("coso")
    .update({ is_delete: 1 })
    .eq("macs", maCS);

  if (error) throw error;
  return data;
};
