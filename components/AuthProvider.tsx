'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebaseClient'
import type { UserProfile } from '@/types/user'

type AuthState = { firebaseUser: User | null; profile: UserProfile | null; isInitializing: boolean; isProfileLoading: boolean; profileMissing: boolean; authError: string | null; isAuthenticated: boolean; refreshProfile: () => Promise<void>; logout: () => Promise<void> }
const AuthContext = createContext<AuthState | null>(null)
const timestamp = (value: any) => value?.toDate?.().toISOString?.()

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null); const [profile, setProfile] = useState<UserProfile | null>(null); const [isInitializing, setInitializing] = useState(true); const [isProfileLoading, setProfileLoading] = useState(false); const [profileMissing, setProfileMissing] = useState(false); const [authError, setAuthError] = useState<string | null>(null)
  const refreshProfile = async () => { if (!firebaseUser || !db) return; setProfileLoading(true); setAuthError(null); try { const snapshot = await getDoc(doc(db, 'users', firebaseUser.uid)); if (!snapshot.exists()) { setProfile(null); setProfileMissing(true); return }; const data = snapshot.data(); setProfile({ uid: firebaseUser.uid, email: data.email || firebaseUser.email || '', displayName: data.displayName || firebaseUser.displayName || '', photoURL: data.photoURL || firebaseUser.photoURL || undefined, role: data.role === 'admin' ? 'admin' : 'user', isActive: data.isActive === true, createdAt: timestamp(data.createdAt), updatedAt: timestamp(data.updatedAt) }); setProfileMissing(false) } catch { setAuthError('We could not load your profile. Please try again.'); setProfile(null) } finally { setProfileLoading(false) } }
  useEffect(() => { if (!auth) { setAuthError('Authentication is not configured.'); setInitializing(false); return }; return onAuthStateChanged(auth, async user => { setFirebaseUser(user); setProfile(null); setProfileMissing(false); if (user) await refreshProfileFor(user); setInitializing(false) }); async function refreshProfileFor(user: User) { if (!db) { setAuthError('Profile service is not configured.'); return }; setProfileLoading(true); try { const snapshot = await getDoc(doc(db, 'users', user.uid)); if (!snapshot.exists()) { setProfileMissing(true); return }; const data = snapshot.data(); setProfile({ uid: user.uid, email: data.email || user.email || '', displayName: data.displayName || user.displayName || '', photoURL: data.photoURL || user.photoURL || undefined, role: data.role === 'admin' ? 'admin' : 'user', isActive: data.isActive === true, createdAt: timestamp(data.createdAt), updatedAt: timestamp(data.updatedAt) }) } catch { setAuthError('We could not load your profile. Please try again.') } finally { setProfileLoading(false) } } }, [])
  const value = useMemo(() => ({ firebaseUser, profile, isInitializing, isProfileLoading, profileMissing, authError, isAuthenticated: Boolean(firebaseUser), refreshProfile, logout: async () => { if (auth) await signOut(auth); setFirebaseUser(null); setProfile(null); setProfileMissing(false) } }), [firebaseUser, profile, isInitializing, isProfileLoading, profileMissing, authError])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() { const state = useContext(AuthContext); if (!state) throw new Error('useAuth must be used inside AuthProvider'); return state }
