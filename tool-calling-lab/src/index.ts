import { chat } from './llm.js'
import { executeTool, orderStatusTool, unknownTool } from './tools.js'

async function callAi(input: string) {
  console.log('================================')
  console.log('用户输入:', input)
  const messages: any[] = [{ role: 'user', content: input }]
  const tools = [orderStatusTool]
  // 1. 发起第一次模型请求
  const response = await chat(messages, tools)

  // 2. 获取 assistant message
  const message = response.choices[0].message

  // 3. 如果没有 tool_calls，直接返回文本
  const toolCalls =
    message.tool_calls?.filter?.((call: any) => call.type === 'function') ?? []
  if (!toolCalls.length) {
    console.log('AI 回答:', message.content)
    return
  }

  // 4. 将 assistant message 中的工具调用加入 messages
  messages.push({
    role: 'assistant' as const,
    content: message.content,
    tool_calls: message.tool_calls
  })

  // 5. 遍历 tool_calls，执行工具
  for (const call of toolCalls) {
    // 6. 将每个工具执行结果加入 messages
    const arg = JSON.parse(call.function.arguments)
    const result = executeTool(call.function.name, arg)

    messages.push({
      role: 'tool' as const,
      tool_call_id: call.id,
      content: JSON.stringify(result)
    })
  }

  // 7. 发起第二次模型请求
  const finalResponse = await chat(messages, tools)
  // 8. 返回最终文本
  console.log('AI 最终回答:', finalResponse.choices[0].message.content)
}

async function main() {
  await callAi('你好')
  await callAi('查询订单 A1001')
  await callAi('查询订单 A1002')
  await callAi('查询订单 A9999')
  await callAi('帮我查询订单状态')
}

main().catch(console.error)
