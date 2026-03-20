export interface Market {
  id: string
  question: string
  description?: string
  slug?: string
  outcomes: string[]
  outcomePrices: string[]
  clobTokenIds: string   // raw JSON string: ["tokenId1","tokenId2"]
  volume24hr: number
  liquidityNum: number
  endDate: string
  image?: string
  active: boolean
  closed: boolean
}

export interface Outcome {
  label: string
  probability: number
}
