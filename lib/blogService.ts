'use client'

import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { db } from '@/lib/firebaseClient'
import type { BlogPost, Category, FeaturedImage, PostStatus } from '@/types/blog'

const timestamp = (value: any) => value?.toDate ? value.toDate().toISOString() : value ?? null
const postFromDoc = (snapshot: any): BlogPost => {
  const value = snapshot.data()
  return { ...value, id: snapshot.id, createdAt: timestamp(value.createdAt), updatedAt: timestamp(value.updatedAt), publishedAt: timestamp(value.publishedAt), scheduledAt: timestamp(value.scheduledAt) } as BlogPost
}
const requireDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db }

export const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export async function isSlugAvailable(slug: string, excludeId?: string) {
  const snapshot = await getDocs(query(collection(requireDb(), 'blogPosts'), where('slug', '==', slug), limit(1)))
  return snapshot.empty || snapshot.docs[0].id === excludeId
}

export async function getPosts() {
  const snapshot = await getDocs(query(collection(requireDb(), 'blogPosts'), orderBy('updatedAt', 'desc')))
  return snapshot.docs.map(postFromDoc)
}
export async function getPost(id: string) { const result = await getDoc(doc(requireDb(), 'blogPosts', id)); return result.exists() ? postFromDoc(result) : null }
export async function getPublishedPosts() {
  const snapshot = await getDocs(query(collection(requireDb(), 'blogPosts'), where('status', '==', 'published'), orderBy('publishedAt', 'desc')))
  return snapshot.docs.map(postFromDoc)
}
export async function getPublishedPostBySlug(slug: string) {
  const snapshot = await getDocs(query(collection(requireDb(), 'blogPosts'), where('status', '==', 'published'), where('slug', '==', slug), limit(1)))
  return snapshot.empty ? null : postFromDoc(snapshot.docs[0])
}
export async function savePost(post: Omit<BlogPost, 'id'>, id?: string) {
  const database = requireDb()
  const payload: any = { ...post, updatedAt: serverTimestamp() }
  if (post.status === 'published' && !post.publishedAt) payload.publishedAt = serverTimestamp()
  if (id) { await updateDoc(doc(database, 'blogPosts', id), payload); return id }
  const created = await addDoc(collection(database, 'blogPosts'), { ...payload, createdAt: serverTimestamp() })
  return created.id
}
export async function setPostStatus(id: string, status: PostStatus) {
  const data: any = { status, updatedAt: serverTimestamp() }
  if (status === 'published') data.publishedAt = serverTimestamp()
  await updateDoc(doc(requireDb(), 'blogPosts', id), data)
}
export async function removePost(id: string) { await deleteDoc(doc(requireDb(), 'blogPosts', id)) }

export async function getCategories() {
  const snapshot = await getDocs(query(collection(requireDb(), 'categories'), orderBy('name')))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as Category))
}
export async function saveCategory(category: Omit<Category, 'id'>, id?: string) {
  if (id) return updateDoc(doc(requireDb(), 'categories', id), { ...category, updatedAt: serverTimestamp() })
  return addDoc(collection(requireDb(), 'categories'), { ...category, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
}
export async function deleteCategory(id: string) { await deleteDoc(doc(requireDb(), 'categories', id)) }

export async function uploadImage(file: File, userId: string, metadata: Pick<FeaturedImage, 'altText' | 'caption'>, onProgress: (percent: number) => void) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Use a JPG, PNG, or WebP image.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.')
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
  if (!cloudName || !uploadPreset) throw new Error('Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local.')
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', uploadPreset)
  formData.append('folder', `promptsocial/blog/${userId}`)
  const response = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`)
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)) }
    request.onerror = () => reject(new Error('Image upload failed. Check your connection and Cloudinary upload preset.'))
    request.onload = () => {
      const payload = JSON.parse(request.responseText || '{}')
      if (request.status >= 200 && request.status < 300) resolve(payload)
      else reject(new Error(payload?.error?.message ?? 'Image upload failed.'))
    }
    request.send(formData)
  })
  const url = response.secure_url
  const storagePath = response.public_id
  await addDoc(collection(requireDb(), 'media'), { url, storagePath, fileName: file.name, mimeType: file.type, size: file.size, ...metadata, uploadedBy: userId, createdAt: serverTimestamp() })
  return { url, storagePath, ...metadata }
}
