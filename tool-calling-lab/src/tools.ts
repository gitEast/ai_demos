type IOrderStatus = 'pending' | 'shipped' | 'cancelled'

interface IOrder {
  id: string
  status: IOrderStatus
}

interface IFnRes_Fulfilled {
  status: 'fulfilled'
  data: any
}
interface IFnRes_Rejected {
  status: 'rejected'
  reason: any
}
type IFnRes = IFnRes_Fulfilled | IFnRes_Rejected

const orders: IOrder[] = [
  { id: 'A1001', status: 'shipped' },
  { id: 'A1002', status: 'pending' },
  { id: 'A1003', status: 'cancelled' }
]

export function getOrderStatus(orderId: string): IFnRes {
  const order = orders.find((order) => order.id === orderId)
  if (order) return { status: 'fulfilled', data: order.status }
  return { status: 'rejected', reason: 'order_not_found' }
}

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

export const unknownTool = {
  type: 'function' as const,
  name: 'unknownTool',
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

const toolRegistry: Record<string, Function> = {
  getOrderStatus
}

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
