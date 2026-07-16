export type UserRole = 'admin' | 'user'
export type UserProfile = { uid: string; email: string; displayName: string; photoURL?: string; role: UserRole; isActive: boolean; createdAt?: string; updatedAt?: string }
