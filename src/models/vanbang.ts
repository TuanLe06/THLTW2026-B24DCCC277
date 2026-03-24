export interface SoVanBang {
  Id: number;
  Nam: number;
  CurrentSo: number;
}

export interface QuyetDinh {
  Id: number;
  SoQD: string;
  Ngay: string;
  TrichYeu: string;
  SoId: number;
  LuotTraCuu: number;
}

export type KieuDuLieu = "string" | "number" | "date";

export interface TruongTuyChinh {
  Id: number;
  Ten: string;
  Kieu: KieuDuLieu;
}

export interface VanBang {
  Id: number;
  SoVaoSo: number;
  SoHieu: string;
  MSV: string;
  HoTen: string;
  NgaySinh: string;
  SoId: number;
  QuyetDinhId: number;
  DuLieuThem: Record<string, any>;
}