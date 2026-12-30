/**
 * @brief 改用 LM Student 本地模型
 */

import { chat } from './llm.js'
import { executeTool, orderStatusTool, unknownTool } from './tools.js'

async function main() {
  const response = await chat(
    [{ role: 'user', content: '帮我查询订单 A1001 的状态' }],
    [orderStatusTool]
  )

  console.dir(response, { depth: null })
}

main().catch(console.error)
