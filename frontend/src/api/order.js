import request from './request'

export function createOrder(data) {
  return request.post('/orders/create', data)
}

export function getBuyerOrders() {
  return request.get('/orders/buyer')
}

export function getSellerOrders() {
  return request.get('/orders/seller')
}

export function getOrder(id) {
  return request.get(`/orders/${id}`)
}

export function payOrder(id) {
  return request.post(`/orders/${id}/pay`)
}

export function shipOrder(id) {
  return request.post(`/orders/${id}/ship`)
}

export function receiveOrder(id) {
  return request.post(`/orders/${id}/receive`)
}

export function cancelOrder(id) {
  return request.post(`/orders/${id}/cancel`)
}
