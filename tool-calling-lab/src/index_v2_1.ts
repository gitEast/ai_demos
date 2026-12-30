import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'
import { EnvHttpProxyAgent, setGlobalDispatcher } from 'undici'
import { orderStatusTool } from './tools.js'

// 配置覆盖
dotenv.config({
  path: ['.env.local', '.env']
})
// 配置全局 HTTP 请求代理
setGlobalDispatcher(new EnvHttpProxyAgent())

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

async function main() {
  // v2 tool calling
  const response = await ai.interactions.create({
    model: process.env.GEMINI_MODEL,
    // v2.1
    input: '帮我查询订单 A1001 的状态',
    tools: [orderStatusTool]
  })

  console.dir(response, { depth: null })
}

main().catch(console.error)
