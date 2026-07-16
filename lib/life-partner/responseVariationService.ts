export class ResponseVariationService {
  private readonly recentResponses: string[] = []

  shouldAvoidRepeat(nextResponse: string) {
    const normalized = nextResponse.toLowerCase().trim()
    const recent = this.recentResponses.slice(-6)
    const repeated = recent.some((item) => item.toLowerCase().trim() === normalized)

    if (!repeated) {
      this.recentResponses.push(nextResponse)
    }

    return repeated
  }

  buildVariation(base: string) {
    this.shouldAvoidRepeat(base)
    return base
  }
}
