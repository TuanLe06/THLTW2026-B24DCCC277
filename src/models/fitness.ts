export interface Workout {
  id: number;
  date: string;
  type: 'Cardio' | 'Strength' | 'Yoga' | 'HIIT' | 'Other';
  duration: number; // phút
  calo: number;
  note?: string;
  status: 'Hoàn thành' | 'Bỏ lỡ';
}

export interface Health {
  id: number;
  date: string;
  weight: number; // kg
  height: number; // cm
  bmi: number;
  heartRate?: number; // bpm
  sleepHours?: number;
}

export interface Goal {
  id: number;
  name: string;
  type: 'Giảm cân' | 'Tăng cơ' | 'Cải thiện sức bền' | 'Khác';
  target: number;
  current: number;
  deadline: string;
  status: 'Đang thực hiện' | 'Đã đạt' | 'Đã hủy';
}

export interface Exercise {
  id: number;
  name: string;
  group: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Full Body';
  level: 'Dễ' | 'Trung bình' | 'Khó';
  desc: string;
  caloPerHour: number;
  guide?: string;
}