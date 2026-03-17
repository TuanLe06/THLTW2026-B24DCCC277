export type VaiTro = "admin" | "nhanvien" | "khach";

export interface NhanVien {
  Id: number;
  Ten: string;
  GioBatDau: number;
  GioKetThuc: number;
  SoKhachToiDa: number;
}

export interface DichVu {
  Id: number;
  Ten: string;
  Gia: number;
  ThoiGian: number;
}

export type TrangThai = "Cho" | "XacNhan" | "HoanThanh" | "Huy";

export interface LichHen {
  Id: number;
  NhanVienId: number;
  DichVuId: number;
  Ngay: string;
  Gio: number;
  TrangThai: TrangThai;
}

export interface DanhGia {
  Id: number;
  LichHenId: number;
  SoSao: number;
  NoiDung: string;
  PhanHoi?: string; // Nhân viên phản hồi lại đánh giá
}