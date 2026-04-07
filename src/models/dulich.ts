export type LoaiDiaDiem = 'Biển' | 'Núi' | 'Thành phố';

export interface DiaDiem {
  Id: number;
  Ten: string;
  Loai: LoaiDiaDiem;
  Gia: number;
  Rating: number;
  HinhAnh: string;
  MoTa: string;
  ThoiGianThamQuan: number; // số giờ
  ChiPhiAnUong: number;
  ChiPhiLuuTru: number;
  ChiPhiDiChuyen: number;
}

export interface LichTrinhItem {
  Id: number;
  DiaDiemId: number;
  Ngay: number;
  ThuTu: number;
}

export interface NganSach {
  AnUong: number;
  DiChuyen: number;
  LuuTru: number;
}

export interface ThongKe {
  Thang: string;
  SoLuong: number;
  DoanhThu: number;
}