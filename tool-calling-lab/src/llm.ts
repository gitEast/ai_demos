import 'dotenv/config'

export async function chat(messages: unknown[], tools: unknown[] = []) {
  const response = await fetch(
    `${process.env.LM_STUDIO_BASE_URL}/chat/completions`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.LM_STUDIO_MODEL,
        messages,
        tools,
        temperature: 0,
        stream: false
      })
    }
  )

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`)
  }

  return response.json()
}
