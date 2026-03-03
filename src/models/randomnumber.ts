// Tao so ngau nhien tu 1 - 100
export const TaoSoNgauNhien = (): number => {
  return Math.floor(Math.random() * 100) + 1;
};

export interface TrangThaiGame {
  SoBiMat: number;
  SoLanDoan: number;
  KetThuc: boolean;
}