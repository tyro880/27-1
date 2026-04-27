import request from './request'

export function getCart() {
  return request.get('/cart')
}

export function addToCart(data) {
  return request.post('/cart/add', data)
}

export function updateCartItem(id, data) {
  return request.put(`/cart/${id}`, data)
}

export function removeFromCart(id) {
  return request.delete(`/cart/${id}`)
}

export function clearCart(productIds) {
  return request.post('/cart/clear', { productIds })
}
