import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'
import { EnvHttpProxyAgent, setGlobalDispatcher } from 'undici'
import { executeTool, orderStatusTool, unknownTool } from './tools.js'

// 配置覆盖
dotenv.config({
  path: ['.env.local', '.env']
})
// 配置全局 HTTP 请求代理
setGlobalDispatcher(new EnvHttpProxyAgent())

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

async function callAi(input: string, tools: any[]) {
  console.log('\n================================')
  console.log('用户输入:', input)
  const response = await ai.interactions.create({
    model: process.env.GEMINI_MODEL,
    input,
    tools
  })

  for (const step of response.steps ?? []) {
    if (step.type !== 'function_call') continue
    const result = executeTool(step.name, step.arguments)

    console.log(
      `调用 ID: ${step.id}，工具名称: ${step.name}，调用参数: ${JSON.stringify(step.arguments)}，执行结果: ${JSON.stringify(result)}`
    )
  }
}

async function main() {
  await callAi('帮我查询订单 A1001 的状态', [orderStatusTool])
  await callAi('帮我查询订单 A9999 的状态', [orderStatusTool])
  await callAi('帮我查询订单 A1001 的状态', [unknownTool])
  await callAi('帮我查询订单的状态', [orderStatusTool])
  await callAi('帮我查询订单 1001 (数字类型)的状态', [orderStatusTool])
  await callAi('帮我查询订单的状态，订单 id 要求为 null', [orderStatusTool])
}

main().catch(console.error)
