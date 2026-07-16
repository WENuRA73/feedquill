import type { LifePartnerProvider } from './types'

export const SUPPORTED_PROVIDERS: { id: LifePartnerProvider; label: string; description: string }[] = [
  {
    id: 'gemini_flash',
    label: 'Gemini Flash',
    description: 'Google Gemini Flash via Generative Language API',
  },
]

async function callGeminiFlash(prompt: string) {
  const apiKey = process.env.GEMINI_API_KEY
  const modelId = process.env.GEMINI_MODEL_ID || 'gemini-flash'

  if (!apiKey) {
    throw new Error('Missing Gemini API key')
  }

  const useApiKey = apiKey.startsWith('AIza')
  const url = useApiKey
    ? `https://generativelanguage.googleapis.com/v1beta2/models/${modelId}:generate?key=${encodeURIComponent(apiKey)}`
    : `https://generativelanguage.googleapis.com/v1beta2/models/${modelId}:generate`

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (!useApiKey) {
    headers.Authorization = `Bearer ${apiKey}`
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      prompt: { text: prompt },
      temperature: 0.75,
      maxOutputTokens: 512,
    }),
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const details = payload?.error?.message || payload?.error?.status || response.statusText
    throw new Error(`Gemini Flash request failed: ${details}`)
  }

  const output = payload?.candidates?.[0]?.output || payload?.output?.text || ''
  if (!output) {
    throw new Error('Gemini Flash returned an empty response.')
  }

  return output
}

export async function callProvider(provider: LifePartnerProvider, prompt: string) {
  switch (provider) {
    case 'gemini_flash':
      return callGeminiFlash(prompt)
    default:
      throw new Error('Only Gemini Flash provider is supported')
  }
}
