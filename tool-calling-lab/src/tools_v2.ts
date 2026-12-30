type IOrderStatus = 'pending' | 'shipped' | 'cancelled'

interface IOrder {
  id: string
  status: IOrderStatus
}

const orders: IOrder[] = [
  { id: 'A1001', status: 'shipped' },
  { id: 'A1002', status: 'pending' },
  { id: 'A1003', status: 'cancelled' }
]

export function getOrderStatus(orderId: string) {
  const order = orders.find((order) => order.id === orderId)
  return order?.status ?? 'not_found'
}

export const orderStatusTool = {
  type: 'function' as const,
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
