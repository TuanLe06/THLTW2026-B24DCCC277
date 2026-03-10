export type LuaChon = "Kéo" | "Búa" | "Bao";

export const LuaChonList: LuaChon[] = ["Kéo", "Búa", "Bao"];

// random lựa chọn
export const randomMay = (): LuaChon => {
  const i = Math.floor(Math.random() * LuaChonList.length);
  return LuaChonList[i];
};

// tính kết quả
export const tinhKetQua = (nguoi: LuaChon, may: LuaChon) => {

  if (nguoi === may) return "Hòa";

  if (
    (nguoi === "Kéo" && may === "Bao") ||
    (nguoi === "Bao" && may === "Búa") ||
    (nguoi === "Búa" && may === "Kéo")
  )
    return "Thắng";

  return "Thua";
};