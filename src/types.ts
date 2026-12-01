export type UserRole = 'designer' | 'admin';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  title: string;
  avatarText: string;
  avatarBg: string;
  specialties: string[];
  rating?: number;
}

export type OrderCategory =
  | '商业路演'
  | '发布会/Keynote'
  | '企业宣传'
  | '年终总结'
  | '学术答辩'
  | '产品提案';

export type OrderStatus = 'open' | 'in_progress' | 'review' | 'completed';

export type OrderProgressStage = '需求确认' | '版式定调' | '内页精修' | '已提交待验收' | '已完成交付';

export interface Order {
  id: string;
  code: string;
  title: string;
  category: OrderCategory;
  industry: string;
  budget: number;
  pages: number;
  deadline: string; // e.g. '2026-12-04 18:00'
  deadlineLabel: string; // e.g. '48小时内' or '3天后'
  urgent: boolean;
  repeatClient: boolean;
  styleTags: string[];
  aspectRatio: '16:9' | '4:3' | '宽屏定制';
  deliverables: string[];
  materialStatus: string;
  brief: string;
  requirements: string[];
  status: OrderStatus;
  createdAt: string;
  assignedToId?: string;
  assignedToName?: string;
  acceptedAt?: string;
  progressStage?: OrderProgressStage;
  deliveryNote?: string;
  deliveryLink?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  description?: string;
}
