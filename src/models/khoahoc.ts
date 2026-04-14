export type TrangThai = 'Đang mở' | 'Đã kết thúc' | 'Tạm dừng';

export interface KhoaHoc {
  Id: number;
  Ten: string;
  GiangVien: string;
  SoLuong: number;
  MoTa: string;
  TrangThai: TrangThai;
}

export const TrangThaiList: TrangThai[] = [
  'Đang mở',
  'Đã kết thúc',
  'Tạm dừng',
];

export const GiangVienList = [
  'Thạch Hạo',
  'Vương Lâm',
  'Lý Liễu',
  'Lý Thiên Đế',
  'Trần Cung',
  'Triệu Vân',
  'Từ Dương',
  'Hiori',
  'Frank LinLi',
  'Phùng Thanh Độ',
];