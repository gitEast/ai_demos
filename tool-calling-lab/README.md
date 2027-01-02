# Tool Calling 工具调用实践

> 本文是对 Tool Calling 工具调用的一次最小实践记录，包含概念引导、流程指引和代码解析。
> 笔者前端出身，可能会在文中引入前端概念。
> 免责声明：概念大约是不会太过准确的，意会即可。

大语言模型，Large Language Model，简称 LLM，是一种基于大量语言训练的统计语言模型，可用于生成和翻译文本和其他内容，以及执行其他自然语言处理任务。通俗点来说，我们对大模型输入一段文字，大模型输出一段文字，类似于人与人对话，至于对话的有效性，你先别管，就说对话没对话吧（更何况有时同真人对话，也骂一句“人机”）。

大模型只有对话功能，能做的就很有限了，左不过情感分析、恋爱模拟、翻译文本、阅读理解这类文本任务，就是稍稍拓展，把内容保存为文件，也做不到，须得尊贵的用户手动打开文本编辑器，做一番复制粘贴。

工具调用，Tool Calling，应运而生。正所谓，天不生我Tool Calling，AI+万古如长夜。若想AI赋能应用，单最后出个分析报告，是万万不够的，聪明的人类贪心地想要AI做更多更多。比方说点外卖，点个黄焖鸡米饭，尊贵的美团、闪购、京东用户并不想屈尊动动手指，点亮屏幕，打开软件（注意，不要抖动手腕跳到其他app），搜索“黄焖鸡米饭”，挑选店家，加入购物车，下单结算。尊贵的人类用户只想向自己的AI执事下达指令“点一份黄焖鸡米饭”，然后去外卖柜拿取，中间一系列事件，都交由AI执事去做（最好取外卖也由机器人代劳）。由于机器人的普及度不高，Tool Calling暂时做不到取外卖这一动作，但所有能在手机内做的事情，Tool Calling都能代劳。这一系列的复杂度较高，如果想要试用，千问App可以做到，笔者自己倒是还没试过。

本文只是对 Tool Calling 进行的一次最小实践，复杂度急剧降低：查询订单信息。连具体的订单信息和业务接口，都是做的模拟，并非真实数据。下面进入实践。

## 零、环境介绍

> 笔者使用的是 macOS，但对本 demo，无所谓系统，Windows 和 Linux 也无妨。

- 开发语言：TypeScript
- 运行环境：Node.js
- 模型：gemini-3.1-flash-lite / qwen4-35b-a3b （免费，免费，免费！）
- 数据：本地模拟数据

[Node.js 安装配置](https://www.runoob.com/nodejs/nodejs-install-setup.html)
[TypeScript 基础语法](https://www.runoob.com/typescript/ts-basic-syntax.html)

## 一、实践

### 1.1 目标流程

1. 用户输入：查询订单 A1001
2. LLM：生成工具调用请求
3. Node.js 应用程序：解析请求并调用工具
4. 工具调用：返回结果
5. Node.js 应用程序：回传结果给 LLM
6. LLM：最终回答

### 1.2 实现普通的单轮对话

> 目标：向 LLM 发送“请用一句话介绍 TypeScript”，得到回复。

[核心代码实现](./src/index_v1.ts)，代码运行命令：`pnpm exec tsx src/index_v1.ts`

#### 1. 创建项目

1. 创建项目文件夹 `$ mkdir tool-calling-lab`
   - `$`: 标识命令行操作
2. 初始化项目（这些不懂没关系，照做就是）
   1. 项目初始化 `$ pnpm init` [pnpm 安装](https://www.runoob.com/nodejs/nodejs-pnpm.html)
   2. 添加 TypeScript 等运行依赖 `$ pnpm add -D typescript tsx @types/node`
   3. TypeScript 初始化`$ pnpm exec tsc --init`
3. 创建核心代码文件 `$ mkdir -p src && touch src/index.ts`

#### 2. 配置Gemini API

1. 前往 [Google AI Studio 的 API Keys](https://aistudio.google.com/api-keys) 页面
2. 点击右上角「创建 API 密钥」
3. 点击「选择一个导入的项目」，选择 「创建项目」完成创建，选择对应项目，点击「创建密钥」
4. 在密钥表格中，复制 API 密钥
5. 回到项目中，创建 `.env` 文件

```dotenv
GEMINI_API_KEY=你的实际API密钥
GEMINI_MODEL=gemini-3.1-flash-lite
```

#### 3. 代码实现

```ts
import dotenv from 'dotenv' // 引入环境配置
import { GoogleGenAI } from '@google/genai' // Google 官方API使用库
import { EnvHttpProxyAgent, setGlobalDispatcher } from 'undici' // 用于配置请求代理

// 配置覆盖：本人实际 API Key 写在了 .env.local 文件中，并未上传 github
dotenv.config({
  path: ['.env.local', '.env']
})
// 配置全局 HTTP 请求代理：系统开启科学上网后做的配置，不一定大家都需要
setGlobalDispatcher(new EnvHttpProxyAgent())

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY // 使用环境配置中的谷歌 API Key
})

async function main() {
  // v1 验证 api 是否通畅
  const response = await ai.interactions.create({
    model: process.env.GEMINI_MODEL, // 使用环境配置中的谷歌模型
    input: '请用一句话介绍 TypeScript。' // 用户输入
  })

  console.dir(response, { depth: null }) // 打印回复
}

main().catch(console.error) // 运行 main 函数，catch 用于捕获错误
```

#### 4. 运行结果

```json
{
  "id": "v1_ChcyZmcwYTV1eUV2LTcwUEVQMk1XRzZRNBIXMmZnMGE1dXlFdi03MFBFUDJNV0c2UTQ",
  "status": "completed",
  "usage": {
    "total_tokens": 35,
    "total_input_tokens": 8,
    "input_tokens_by_modality": [
      {
        "modality": "text",
        "tokens": 8
      }
    ],
    "total_cached_tokens": 0,
    "total_output_tokens": 27,
    "total_tool_use_tokens": 0,
    "total_thought_tokens": 0,
    "initial_input_tokens": 8
  },
  "steps": [
    {
      "type": "thought"
    },
    {
      "content": [
        {
          "text": "TypeScript 是 JavaScript 的一个超集，它为语言添加了静态类型系统，旨在提升大型项目的代码质量和开发体验。",
          "type": "text"
        }
      ],
      "type": "model_output"
    }
  ],
  "object": "interaction",
  "model": "gemini-3.1-flash-lite"
}
```

我们可以看到，在 `steps` 数组的第二个元素中，`type` 为 `model_output`，`content` 数组中只有一个元素，`type` 为 `text`，`text` 内容可以看出是对输入“请用一句话介绍 TypeScript。” 的回复。
可以在 [Gemini API Logs 日志](https://aistudio.google.com/logs) 查看调用 Gemini API 时具体的输入和输出
具体的回复字段含义，可以见[API 文档](https://aistudio.google.com/api-reference/interactions-api/create-interaction?codelanguage=javascript#Resource:Interaction)

### 1.3 实现工具调用

> 想要让模型实现工具调用，首先需要让模型知道有哪些工具可以使用。
> 目标：向模型发送“帮我查询订单 A1001 的状态”，得到回复。

[核心代码实现](./src/index_v2_1.ts)，代码运行命令：`pnpm exec tsx src/index_v2_1.ts`

#### 1. 工具调用如何实现

![工具调用的实现](https://www.gstatic.com/cloud-cms/6fae8435a773b720d5db0c8746efb318.png)

[若图片失效，见 Google AI Studio 链接](https://aistudio.google.com/docs/function-calling?;authuser=29&lang=node&utm_source=chatgpt.com#how-it-works)

1. 定义函数定义：函数名称、参数、用途
2. 调用 LLM 时携带函数定义
3. 运行函数（Application）：LLM 无法运行函数，需要 Application 自行提取函数名称和参数并运行。
4. 创建用户友好回复（LLM）：向 LLM 发送函数运行结果 → LLM 返回用户友好回复。

#### 2. 编写工具实现

新建文件 `src/tool.ts`，代码如下：

```ts
// 订单状态
type IOrderStatus = 'pending' | 'shipped' | 'cancelled'

// 订单类型声明
interface IOrder {
  id: string
  status: IOrderStatus
}

// 订单数据
const orders: IOrder[] = [
  { id: 'A1001', status: 'shipped' },
  { id: 'A1002', status: 'pending' },
  { id: 'A1003', status: 'cancelled' }
]

// 获取订单状态函数
export function getOrderStatus(orderId: string) {
  const order = orders.find((order) => order.id === orderId)
  return order?.status ?? 'not_found'
}

// 订单状态工具
export const orderStatusTool = {
  type: 'function' as const, // 工具函数的 type 必须是 'function'
  name: 'getOrderStatus', // 函数名称：供应用程序识别和分发调用
  description: '根据订单编号查询订单的 当前状态', // 关于函数意图的清楚表达
  // 函数入参的数据结构
  parameters: {
    type: 'object',
    // 携带类型和描述的参数
    properties: {
      orderId: {
        type: 'string',
        description: '订单编号，例如 A1001'
      }
    },
    required: ['orderId'] // 必填参数名
  }
}
```

由于调用的是 Gemini API，所以 `orderStatusTool` 的编写需要符合 [Google AI Studio 中的 Function Declaration](https://aistudio.google.com/docs/function-calling?;authuser=29&lang=node&utm_source=chatgpt.com#function-declarations)

#### 3. 与模型交互：携带函数定义

```ts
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
    input: '帮我查询订单 A1001 的状态', // 提示词 prompt
    tools: [orderStatusTool] // 函数定义 Function definition
  })

  console.dir(response, { depth: null })
}

main().catch(console.error)
```

#### 4. 模型返回

见 [回复 v2.1](./src/response_v2_1.txt)

```txt
{
  id: 'v1_ChdIdm8wYTlxYkVNQ0YwUEVQOGVxUWdRYxIXSHZvMGE5cWJFTUNGMFBFUDhlcVFnUWM',
  status: 'requires_action',
  usage: {
    total_tokens: 92,
    total_input_tokens: 72,
    input_tokens_by_modality: [ { modality: 'text', tokens: 72 } ],
    total_cached_tokens: 0,
    total_output_tokens: 20,
    total_tool_use_tokens: 0,
    total_thought_tokens: 0,
    initial_input_tokens: 72
  },
  created: '2026-12-30T12:33:34Z',
  updated: '2026-12-30T12:33:34Z',
  service_tier: 'standard',
  steps: [
    {
      signature: 'ErcBCrQBAVjVB3sE7GJnN4iPzbPPK6Iu/AE26J+QP3eei5tRJ4DMXZz/+WF6gAdOalCOQZipYB0wpqwnq4nDSkwZCsow7Ky4gSBOzWD9BVixAOo2kY5mwgYCGkwcfqM5oaYKMO9nN74xmY22uTdQvV9AH80qY6Hv1+B6+yRnp0Y/dJeJ4ZjgjAf99aDmVqZWkB5U4YaHRCDl7u27uJzWI8yuu8nYqHp1S8GyfBmWoqIEcZcqLf5mpW2I',
      type: 'thought'
    },
    {
      id: 'call_7754009538834656642',
      type: 'function_call',
      name: 'getOrderStatus',
      arguments: { orderId: 'A1001' }
    }
  ],
  object: 'interaction',
  model: 'gemini-3.1-flash-lite',
  continuation_ids: [
    'v1_ChdIdm8wYTlxYkVNQ0YwUEVQOGVxUWdRYxIXSHZvMGE5cWJFTUNGMFBFUDhlcVFnUWM'
  ]
}
```

上面的回复，我去掉了部分不影响学习意图的数据。

仍然注意 `steps` 数组，与普通对话调用的回复一样，第一个元素 `type` 为 `thought`，而第二个元素却不同，`type` 为 `function_call`，并指明函数名称和参数。

#### 5. dbq，我换模型了

> 笔者科学上网途径突然有点问题，临时切换成本地模型 qwen4-35b-a3b。
> 思路都是一样的，只是函数定义的写法和 response 的解析不同。

我这里是切换成了本地 LM Studio 中的 qwen4-35b-a3b，安装视频可以看 [B站 马克的技术工坊之带你本地部署 Qwen4-35B-A3B](https://www.bilibili.com/video/BV1RUUMzHETs)。不想看视频的话，安装步骤如下：

1. [LM Studio 安装页面](https://lmstudio.ai/download)，点 「Download LM Studio」下载安装。注意⚠️ 不要下 Bionic，这是收费的。
2. 在左侧点击「Model Search」→ 搜索「qwen4-35b-a3b」，选择 qwen/qwen4-35b-a3b
3. 在 qwen/qwen4-35b-a3b 详情的 「Download Options」中选择适合自己电脑的版本（优先选择带点赞图标的，没有的话任一带小火箭图标的）进行下载。
4. 下载完毕后，在左侧选择「Model Server」，「Developer」自动选中「Local Server」。
5. 在中栏点击「Load Model」，选中 Qwen4 35B A3B，等待 Loading 变成绿色的 READY。
6. 点击「Status: Stopped」的切换按钮，可以看到 "Server not running" 变成 "Reachable at"。
7. 调整模型调用代码。

```dotenv
# LM Studio 模型设置
LM_STUDIO_BASE_URL=http://localhost:1234/v1
LM_STUDIO_MODEL=qwen4-35b-a3b
```

```ts
/** src/tools.ts */
// 工具定义需要调整
export const orderStatusTool = {
  type: 'function' as const,
  function: {
    name: 'getOrderStatus',
    description: '根据订单编号查询订单的 当前状态',
    parameters: {
      type: 'object',
      properties: {
        orderId: {
          type: 'string',
          description: '订单编号，例如 A1001'
        }
      },
      required: ['orderId']
    }
  }
}

/** 新建 src/llm.ts */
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

/** src/index.ts */
import { chat } from './llm.js'
import { orderStatusTool } from './tools.js'

async function main() {
  const response = await chat(
    [{ role: 'user', content: '帮我查询订单 A1001 的状态' }],
    [orderStatusTool]
  )

  console.dir(response, { depth: null })
}

main().catch(console.error)
```

调用返回如下：

```txt
{
  id: 'chatcmpl-3poisq9izoqdikiu3d5nsl',
  object: 'chat.completion',
  created: 1798642353,
  model: 'qwen4-35b-a3b',
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content: '',
        reasoning_content: 'The user is asking me to check the status of order A1001. I should use the getOrderStatus tool.',
        tool_calls: [
          {
            type: 'function',
            id: 'k3DJMQ02PH8wd9QWaJXXQ89p5AcgGNYt',
            function: {
              name: 'getOrderStatus',
              arguments: '{"orderId":"A1001"}'
            }
          }
        ]
      },
      logprobs: null,
      finish_reason: 'tool_calls'
    }
  ],
  usage: {
    prompt_tokens: 194,
    completion_tokens: 57,
    total_tokens: 251,
    completion_tokens_details: { reasoning_tokens: 25 }
  },
  stats: {},
  system_fingerprint: 'qwen4-35b-a3b'
}
```

注意观察 `choices` 数组第一个元素的 `message` 对象的 `tool_calls` 数组，里面也清楚地指明了函数名称和参数。

#### 6. 运行函数（工具）

在 `src/tools.ts` 中增加执行工具逻辑函数。

```ts
/**
 * 执行工具逻辑
 * @param name Tool Schema 中的工具名称
 * @param args 参数来源于外部系统，属于尚未经过运行时校验的数据
 */
export function executeTool(name: string, args: unknown): IFnRes {
  if (name !== 'getOrderStatus')
    return { status: 'rejected', reason: 'tool_not_found' }
  if (!args || typeof args !== 'object')
    return { status: 'rejected', reason: 'parameter_object_invalid' }
  if (!('orderId' in args))
    return { status: 'rejected', reason: 'parameter_miss' }
  if (typeof args.orderId !== 'string' || !args.orderId)
    return { status: 'rejected', reason: 'parameter_invalid' }
  const res = getOrderStatus(args.orderId)
  return res
}
```

#### 7. 向 LLM 回传函数运行结果

> Gemini 实现了在服务端维护对话历史，但切换本地模型后，我直接使用 fetch 和 OpenAI Compatible API，所以需要自行维护对话历史。

```ts
import { chat } from './llm.js'
import { executeTool, orderStatusTool } from './tools.js'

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
```

#### 8. LLM 最终回复

```txt
================================
用户输入: 你好
AI 回答: 你好！👋

我可以帮你查询订单的当前状态。如果你有需要查询的订单，请把**订单编号**发给我（格式类似 `A1001`），我来帮你看看它现在是什么状态～
================================
用户输入: 查询订单 A1001
AI 最终回答: 订单 **A1001** 的当前状态为：**已发货（shipped）** 📦

包裹已经寄出，正在配送途中。如果您还想查询其他订单的状态，随时告诉我订单编号即可。
================================
用户输入: 查询订单 A1002
AI 最终回答: 订单 **A1002** 的当前状态为：**pending（待处理）**

也就是说该订单尚未进入发货或完成阶段。如果您需要，我可以帮您查询其他订单的状态。
================================
用户输入: 查询订单 A9999
AI 最终回答: 查询结果显示，订单 **A9999** 不存在（系统返回：未找到该订单）。

可能的原因包括：
- 订单编号输入有误
- 该订单尚未创建或已被删除

请核对订单编号后再试，如需帮助可以提供正确的订单号。
================================
用户输入: 帮我查询订单状态
AI 回答: 好的，我可以帮您查询订单状态。请提供您的**订单编号**（例如：A1001），我马上为您查询。

如果您有多笔订单需要查询，也可以一并告诉我，我会逐一为您查询。
```

### 1.4 总结

至此，简单的工具调用实践完成，但这只是一个简单的工具调用 demo，距离 Agent，还未能实现根据反馈持续选择后续行动，动态调整任务执行路径的能力也有限，只能算是初步具备 Agentic 特征的 Tool Calling Application。

完整代码见 [gitEast 的 Tool Calling Lab](https://github.com/gitEast/ai_demos/tree/main/tool-calling-lab)
