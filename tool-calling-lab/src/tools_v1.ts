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
