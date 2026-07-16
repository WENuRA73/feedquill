import type { LifePartnerLanguageStyle } from './types'

const SINHALA_CHARACTERS = /[\u0D80-\u0DFF]/
const SINGLISH_MARKERS = ['mama', 'oya', 'ada', 'ane', 'ehenam', 'wada', 'thiyenawa', 'kiyanne', 'ne', 'da', 'hmm']

export class LanguageStyleDetector {
  detect(message: string): LifePartnerLanguageStyle {
    const trimmed = message.trim()
    if (!trimmed) return 'mixed'

    if (SINHALA_CHARACTERS.test(trimmed)) {
      return 'sinhala'
    }

    const lowered = trimmed.toLowerCase()
    const hasEnglish = /[a-z]/i.test(trimmed)
    const hasSinglishMarker = SINGLISH_MARKERS.some((marker) => lowered.includes(marker))

    if (hasEnglish && hasSinglishMarker) {
      return 'singlish'
    }

    if (hasEnglish) {
      return 'english'
    }

    return 'mixed'
  }
}
