export type TrangThai = 'Pending' | 'Approved' | 'Rejected';

export interface CLB {
  Id: number;
  Ten: string;
  NgayThanhLap: string;
  MoTa: string;        // HTML string
  AnhDaiDien?: string; // URL ảnh
  ChuNhiem: string;    // nhập text
  HoatDong: boolean;
}

export interface DonDangKy {
  Id: number;
  HoTen: string;
  Email: string;
  SDT: string;
  GioiTinh: string;
  DiaChi: string;
  SoThich: string;
  CLBId: number;
  LyDo: string;
  TrangThai: TrangThai;
  GhiChu?: string;
  LichSu: string[];
}

export const TrangThaiList: TrangThai[] = [
  'Pending',
  'Approved',
  'Rejected',
];