export type UserRole = 'admin' | 'client';

export type QuestionStatus = 'pending' | 'answered';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  expoPushToken?: string | null;
  createdAt?: unknown;
}

export interface Question {
  id: string;
  userId: string;
  userEmail: string;
  subject: string;
  body: string;
  status: QuestionStatus;
  answer?: string;
  answeredAt?: unknown;
  answeredBy?: string;
  createdAt?: unknown;
}

export interface CompanyInfo {
  about: string;
  mission: string;
  vision: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  /**
   * Optional icon identifier.
   * For now, we treat this as an Ionicons name stored in Firestore.
   */
  icon?: string;
  createdAt?: unknown;
}
