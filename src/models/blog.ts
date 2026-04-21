// ===== TYPES =====
export type TrangThai = 'Nháp' | 'Đã đăng';

export interface Tag {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  summary: string; // [THÊM] tóm tắt bài viết hiển thị trên card
  content: string;
  thumbnail: string;
  tags: number[];
  status: TrangThai;
  createdAt: number;
  views: number;
}

// ===== LOCAL STORAGE KEYS =====
export const BLOG_KEYS = {
  POST: 'BLOG_POST',
  TAG: 'BLOG_TAG',
};

// ===== STORAGE UTILS =====
export const saveLS = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const loadLS = (key: string) => {
  const d = localStorage.getItem(key);
  return d ? JSON.parse(d) : [];
};

// ===== HELPER =====
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};