// src/models/quanlidethi.ts

// ==================== INTERFACES ====================

export interface MonHoc {
  Id: number;
  MaMon: string;
  TenMon: string;
  SoTinChi: number;
}

export interface KhoiKienThuc {
  Id: number;
  TenKhoi: string;
}

export interface CauHoi {
  Id: number;
  MonId: number;
  KhoiId: number;
  NoiDung: string;
  DoKho: string;
}

export interface CauTrucDoKho {
  doKho: string;
  soCau: number;
}

export interface CauTrucKhoi {
  khoiId: number;
  doKhoList: CauTrucDoKho[];
}

/** Cấu trúc đề thi — template lưu lại để tái sử dụng */
export interface CauTrucDeThi {
  Id: number;
  TenCauTruc: string;
  MonId: number;
  CauTrucKhoiList: CauTrucKhoi[];
  CreatedAt: number;
}

export interface DeThi {
  Id: number;
  MonId: number;
  /** Link tới cấu trúc nếu đề được tạo từ cấu trúc */
  CauTrucId?: number;
  CauHoi: CauHoi[];
  CreatedAt: number;
}

/** Row dùng trong form tạo cấu trúc đề */
export interface CauTrucRow {
  khoiId: number | undefined;
  soDeRow: number;
  soTBRow: number;
  soKhoRow: number;
  soRatKhoRow: number;
}

// ==================== CONSTANTS ====================

export const DoKhoList: string[] = ["Dễ", "Trung bình", "Khó", "Rất khó"];

export const LS_KEYS = {
  MON: "QL_MON",
  KHOI: "QL_KHOI",
  CAUHOI: "QL_CAUHOI",
  DETHI: "QL_DETHI",
  CAUTRUC: "QL_CAUTRUC",
} as const;

/** Màu tag antd tương ứng từng mức độ khó */
export const DoKhoColor: Record<string, string> = {
  "Dễ": "green",
  "Trung bình": "blue",
  "Khó": "orange",
  "Rất khó": "red",
};

/** Màu hex border-left dùng trong modal xem đề */
export const DoKhoBorderColor: Record<string, string> = {
  "Dễ": "#52c41a",
  "Trung bình": "#1890ff",
  "Khó": "#fa8c16",
  "Rất khó": "#f5222d",
};

// ==================== HELPERS ====================

/**
 * Chọn ngẫu nhiên n phần tử từ mảng (Fisher-Yates).
 * Không thay đổi mảng gốc.
 */
export const randomPick = <T,>(arr: T[], n: number): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
};

/**
 * Đếm số câu theo từng mức độ khó trong một danh sách câu hỏi.
 */
export const demCauTheoDoKho = (cauHoiList: CauHoi[]): Record<string, number> => {
  const counts: Record<string, number> = {
    "Dễ": 0,
    "Trung bình": 0,
    "Khó": 0,
    "Rất khó": 0,
  };
  for (const q of cauHoiList) {
    counts[q.DoKho] = (counts[q.DoKho] || 0) + 1;
  }
  return counts;
};