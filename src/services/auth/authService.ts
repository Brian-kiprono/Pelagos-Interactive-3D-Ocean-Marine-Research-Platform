import { z } from 'zod';
import type { UserProfile } from '@/src/types/ocean';

const RegisterSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  displayName: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters.')
    .max(60, 'Display name must be 60 characters or fewer.'),
  institution: z.string().trim().max(100).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const LoginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export interface AuthSessionState {
  user: UserProfile | null;
  mode: 'local-demo' | 'production-configured';
  isProductionSecure: boolean;
  notice: string;
}

export interface IAuthService {
  getSession(): Promise<AuthSessionState>;
  login(email: string, password: string): Promise<AuthSessionState>;
  register(input: {
    email: string;
    displayName: string;
    institution?: string;
    password: string;
  }): Promise<AuthSessionState>;
  requestPasswordReset(email: string): Promise<{ message: string }>;
  logout(): Promise<AuthSessionState>;
}

const DEMO_USER_STORAGE_KEY = 'pelagos.demo_profile.v1';

/**
 * Local-First Demo Authentication Adapter.
 * NOTE: Intentionally does NOT store passwords or claim production security.
 * When Supabase or Firebase env vars are configured, swap this adapter in `serviceRegistry.ts`.
 */
class LocalDemoAuthService implements IAuthService {
  private activeUser: UserProfile | null = null;

  constructor() {
    try {
      const saved = window.localStorage.getItem(DEMO_USER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UserProfile;
        if (parsed && typeof parsed.email === 'string' && typeof parsed.id === 'string') {
          this.activeUser = parsed;
        }
      }
    } catch {
      this.activeUser = null;
    }
  }

  private buildState(): AuthSessionState {
    return {
      user: this.activeUser,
      mode: 'local-demo',
      isProductionSecure: false,
      notice:
        'Local-First Development Mode: profile state is saved locally in your browser. Configure Supabase or Firebase in .env.local for production server-verified authentication.',
    };
  }

  async getSession(): Promise<AuthSessionState> {
    return this.buildState();
  }

  async login(email: string, password: string): Promise<AuthSessionState> {
    const validated = LoginSchema.parse({ email, password });
    const cleanEmail = validated.email.toLowerCase();
    const existing = this.activeUser;

    this.activeUser = {
      id: existing?.email === cleanEmail ? existing.id : `demo-${Date.now()}`,
      email: cleanEmail,
      displayName: existing?.email === cleanEmail ? existing.displayName : cleanEmail.split('@')[0],
      role: 'researcher',
      institution: existing?.institution ?? 'Independent Marine Explorer (Local Demo)',
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    window.localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(this.activeUser));
    return this.buildState();
  }

  async register(input: {
    email: string;
    displayName: string;
    institution?: string;
    password: string;
  }): Promise<AuthSessionState> {
    const validated = RegisterSchema.parse(input);
    this.activeUser = {
      id: `demo-${Date.now()}`,
      email: validated.email.toLowerCase(),
      displayName: validated.displayName,
      role: 'researcher',
      institution: validated.institution || 'Independent Marine Explorer (Local Demo)',
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(this.activeUser));
    return this.buildState();
  }

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const parsed = z.string().email().safeParse(email);
    if (!parsed.success) {
      throw new Error('Please enter a valid email address.');
    }
    return {
      message:
        'Local Demo Mode: no email was dispatched. When connected to Supabase Auth or Firebase Auth, a signed recovery link is sent to your address.',
    };
  }

  async logout(): Promise<AuthSessionState> {
    this.activeUser = null;
    window.localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    return this.buildState();
  }
}

export const authService: IAuthService = new LocalDemoAuthService();
