'use client'
import { useAuth } from '@/components/AuthProvider'
export function useAdmin() { const { firebaseUser, profile, isInitializing, isProfileLoading } = useAuth(); return { user: firebaseUser, loading: isInitializing || isProfileLoading, authorized: profile?.role === 'admin' && profile.isActive } }
