本次学习规划：Tool Calling（工具调用）
我建议本次学习 Tool Calling。考虑到你已有 JavaScript、TypeScript 和前端工程基础，我们将从普通 LLM 对话逐步过渡到一个能够使用外部工具的 AI 应用。

这个概念也是后续学习 MCP、Workflow 和 Agent 的重要基础。
一、学习目标
完成本次学习后，你应当能够：

- 理解为什么单纯调用 LLM API 无法满足某些应用需求。
- 理解 Tool Calling 的完整运行机制。
- 区分模型、应用程序与工具的职责。
- 独立使用 TypeScript 实现最小 Tool Calling 闭环。
- 判断哪些业务场景需要 Tool Calling。
  二、课程安排
  模块 学习内容 参考时长

1. Pain Point 普通 LLM 的能力边界 10 min
2. Solution Tool Calling 的设计思想 10 min
3. Mechanism 工具声明、调用请求、工具执行、结果回传 20 min
4. Engineering Practice 独立实现最小 Tool Calling 应用 35 min
5. Architecture 职责划分、安全边界与工程取舍 15 min
6. Verification 知识验收与代码验证 10 min
   合计 100 min
   参考时长可灵活调整，不为凑时长而学习。
   三、最小实践单元：AI 订单查询助手
   功能需求
   用户通过自然语言询问：
   帮我查询订单 A1001 的状态。

LLM 无法直接访问订单数据，但应用程序提供了一个 getOrderStatus 工具，使整个系统能够完成查询。
Tool Calling 的核心：模型提出调用请求，应用程序负责实际执行。
技术选型

- 开发语言：TypeScript
- 运行环境：Node.js
- 模型接口：支持 Tool Calling 的 LLM API
- 数据来源：本地模拟订单数据
- 交互方式：终端 CLI
  暂时不引入 Vue、数据库、LangChain、MCP 或 Agent 框架，避免额外的工程复杂度掩盖核心机制。
  预期项目结构
  tool-calling-lab/
  ├── src/
  │ ├── index.ts
  │ └── tools.ts
  ├── .env
  ├── .gitignore
  ├── package.json
  └── tsconfig.json

四、实践验收标准
功能验收清单
0/5
[ ] 普通问候：模型直接回答，无须调用工具
[ ] 合法订单查询：模型发出正确的工具调用请求
[ ] 不存在的订单：应用程序返回明确的查询结果
[ ] 非法工具参数：应用程序执行参数校验
[ ] 工具执行完成：模型依据真实结果生成回答

五、在整体知识体系中的位置
LLM → Prompt → Context
Structured Output
Tool Calling
本次学习
MCP / Workflow
Agent

本次课程不追求实现一个复杂的 AI 产品，而是理解 AI 应用如何从文本生成系统演变为能够与外部软件系统交互的应用程序。

确认规划后，我们从第一模块 Pain Point：为什么 LLM 需要工具？ 开始，逐步讲解、提问、实践，不一次性公布全部实现代码。
