export {}

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      GEMINI_API_KEY: string
      GEMINI_MODEL: string
      LM_STUDIO_BASE_URL: string
      LM_STUDIO_MODEL: string
    }
  }
}
