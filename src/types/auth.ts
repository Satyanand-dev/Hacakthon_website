export type UserRole = 'user' | 'admin';

export interface AuthSession {
  name: string;
  email: string;
  role: UserRole;
}

export type ApplicationStatus = 'pending' | 'approved' | 'waitlisted';

export interface HackerApplication {
  id: string;
  name: string;
  email: string;
  trackId: string;
  status: ApplicationStatus;
  submittedAt: string;
}
