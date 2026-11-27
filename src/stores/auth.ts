import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: number
  name: string
  email: string
  /** account plan: Free / Plus / Black */
  plan: string
  document: string
}

/** Suggested demo account shown on the login screen. Any email/password works. */
export const DEMO_CREDENTIALS = { email: 'cliente@banco.com', password: 'demo123' }

interface AuthState {
  user: User | null
  isAuthenticated: () => boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (name: string, email: string, password: string) => Promise<boolean>
  logout: () => void
  updateProfile: (patch: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated() {
        return get().user !== null
      },
      // Mock auth: any non-empty email/password logs in.
      async login(email, password) {
        await new Promise((r) => setTimeout(r, 500))
        if (!email || !password) return false
        const isDemo = email === DEMO_CREDENTIALS.email
        const raw = email.split('@')[0].replace(/[._-]/g, ' ') || 'Cliente'
        const name = isDemo ? 'Cliente Banco' : raw.charAt(0).toUpperCase() + raw.slice(1)
        set({ user: { id: 1, name, email, plan: 'Plus', document: '123.•••.•••-09' } })
        return true
      },
      async register(name, email, password) {
        await new Promise((r) => setTimeout(r, 500))
        if (!name || !email || !password) return false
        set({ user: { id: 1, name, email, plan: 'Free', document: '' } })
        return true
      },
      logout() {
        set({ user: null })
      },
      updateProfile(patch) {
        const user = get().user
        if (!user) return
        set({ user: { ...user, ...patch } })
      },
    }),
    { name: 'fin-auth', partialize: (s) => ({ user: s.user }) }
  )
)
