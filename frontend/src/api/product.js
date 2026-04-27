import request from './request'

export function getProducts() {
  return request.get('/products')
}

export function getProduct(id) {
  return request.get(`/products/${id}`)
}

export function getSellerProducts() {
  return request.get('/products/seller/list')
}

export function createProduct(data) {
  return request.post('/products', data)
}

export function updateProduct(id, data) {
  return request.put(`/products/${id}`, data)
}
