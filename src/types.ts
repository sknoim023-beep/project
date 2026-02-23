export interface Student {
  id: number;
  name: string;
  father_name: string;
  mother_name: string;
  dob: string;
  age: number;
  class_id: number;
  admission_no: string;
  education_data: string;
  certificates: string;
  status: string;
}

export interface Teacher {
  id: number;
  name: string;
  dob: string;
  qualification: string;
  subject: string;
  family_members: string;
  family_condition: string;
  joining_date: string;
  status: string;
}

export interface ClassRecord {
  id: number;
  name: string;
  section: string;
  class_teacher_id: number;
}

export interface Schedule {
  id: number;
  class_id: number;
  teacher_id: number;
  subject: string;
  day: string;
  period: number;
  room: string;
}

export interface Donation {
  id: number;
  donor_name: string;
  amount: number;
  date: string;
  purpose: string;
  receipt_no: string;
  ai_bill_content: string;
}

export interface Expense {
  id: number;
  amount: number;
  date: string;
  category: string;
  description: string;
  approved_by: number;
}

export interface AttendanceRecord {
  id: number;
  date: string;
  type: 'student' | 'teacher';
  entity_id: number;
  status: 'present' | 'absent' | 'leave';
}
