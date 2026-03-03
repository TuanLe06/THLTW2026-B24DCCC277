export interface MonHoc {
  Id: number;
  TenMon: string;
}

export interface LichHoc {
  Id: number;
  MonId: number;
  NgayHoc: string; 
  ThoiLuong: number; 
  NoiDung: string;
  GhiChu: string;
}

export interface MucTieu {
  Id: number;
  Thang: string;
  MonId?: number;
  SoGio: number;
}