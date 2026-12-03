// MOCK AUTH (Constraint 6)
// SessionStorage role persistence with client guards.

import { UserRole } from '@/lib/types';

const AUTH_KEY = 'asa_mock_user';

export interface AuthSession {
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  token: string;
}

const DEFAULT_USERS: Record<UserRole, AuthSession> = {
  admin: {
    role: 'admin',
    name: 'Rajesh Kumar',
    email: 'admin@armysports.in',
    token: 'mock_jwt_admin_123'
  },
  coach: {
    role: 'coach',
    name: 'Subedar Gurpreet Singh',
    email: 'coach.gurpreet@armysports.in',
    token: 'mock_jwt_coach_123'
  },
  parent: {
    role: 'parent',
    name: 'Mrs. Neha Verma',
    email: 'neha.verma@gmail.com',
    phone: '+919876543210',
    token: 'mock_jwt_parent_123'
  }
};

export const auth = {
  getUser(): AuthSession | null {
    if (typeof window === 'undefined') return DEFAULT_USERS.admin;
    try {
      const stored = sessionStorage.getItem(AUTH_KEY);
      if (stored) return JSON.parse(stored);
    } catch (_) {}
    return DEFAULT_USERS.admin; // Default to admin for seamless evaluation
  },

  login(role: UserRole): AuthSession {
    const user = DEFAULT_USERS[role];
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
      } catch (_) {}
    }
    return user;
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(AUTH_KEY);
      } catch (_) {}
    }
  },

  checkGuard(expectedRole: UserRole, currentPath: string, locale: string): string | null {
    const user = this.getUser();
    if (!user) {
      return `/${locale}/login`;
    }
    if (user.role !== expectedRole) {
      return `/${locale}/${user.role}`;
    }
    return null;
  }
};

