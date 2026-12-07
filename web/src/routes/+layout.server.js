import { getHeadlines, MOCK } from '#lib/server/sportsdb'

export async function load() {
  let headlines = []
  try {
    headlines = await getHeadlines()
  } catch {
    headlines = []
  }
  return {
    headlines: headlines.slice(0, 24),
    demo: MOCK,
  }
}
