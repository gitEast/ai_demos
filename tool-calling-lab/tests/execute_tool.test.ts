import { executeTool } from '../src/tools'

// 正常调用
console.log(
  executeTool('getOrderStatus', {
    orderId: 'A1001'
  })
)

// 查询不存在的订单
console.log(
  executeTool('getOrderStatus', {
    orderId: 'A9999'
  })
)

// 不存在的工具
console.log(
  executeTool('unknownTool', {
    orderId: 'A1001'
  })
)

// 缺失参数
console.log(executeTool('getOrderStatus', {}))

// 参数类型错误
console.log(
  executeTool('getOrderStatus', {
    orderId: 1001
  })
)

// 非法参数对象
console.log(executeTool('getOrderStatus', null))
