const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readJSONFile, writeJSONFile } = require('../utils/fileStorage');
const { authenticate, requireSeller, requireBuyer } = require('../middleware/auth');

const router = express.Router();

const ORDER_STATUSES = {
  PENDING_PAYMENT: 'pending_payment',
  PAID: 'paid',
  PENDING_SHIPMENT: 'pending_shipment',
  SHIPPED: 'shipped',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const STATUS_NAMES = {
  [ORDER_STATUSES.PENDING_PAYMENT]: '待付款',
  [ORDER_STATUSES.PAID]: '已付款',
  [ORDER_STATUSES.PENDING_SHIPMENT]: '待发货',
  [ORDER_STATUSES.SHIPPED]: '已发货',
  [ORDER_STATUSES.COMPLETED]: '已完成',
  [ORDER_STATUSES.CANCELLED]: '已取消'
};

router.post('/create', authenticate, requireBuyer, (req, res) => {
  const { items } = req.body;
  
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: '请选择要购买的商品' });
  }
  
  const products = readJSONFile('products.json');
  const sellers = readJSONFile('users.json').filter(u => u.role === 'seller');
  
  const sellerItems = {};
  const errors = [];
  
  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    
    if (!product || product.status !== 'active') {
      errors.push(`商品 ${item.productId} 不存在或已下架`);
      continue;
    }
    
    if (product.stock < item.quantity) {
      errors.push(`商品 ${product.name} 库存不足，当前库存: ${product.stock}`);
      continue;
    }
    
    if (!sellerItems[product.sellerId]) {
      sellerItems[product.sellerId] = [];
    }
    
    sellerItems[product.sellerId].push({
      ...item,
      productName: product.name,
      productPrice: product.price,
      productImage: product.image
    });
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join('; ') });
  }
  
  const orders = readJSONFile('orders.json');
  const newOrders = [];
  
  for (const [sellerId, sellerItemsList] of Object.entries(sellerItems)) {
    const totalAmount = sellerItemsList.reduce((sum, item) => sum + (item.productPrice * item.quantity), 0);
    const seller = sellers.find(s => s.id === sellerId);
    
    const order = {
      id: uuidv4(),
      orderNo: 'ORD' + Date.now() + Math.random().toString(36).substring(2, 6).toUpperCase(),
      buyerId: req.user.id,
      buyerName: req.user.username,
      sellerId,
      sellerName: seller?.username || '未知商家',
      items: sellerItemsList,
      totalAmount,
      status: ORDER_STATUSES.PENDING_PAYMENT,
      statusName: STATUS_NAMES[ORDER_STATUSES.PENDING_PAYMENT],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    newOrders.push(order);
    orders.push(order);
  }
  
  for (const item of items) {
    const productIndex = products.findIndex(p => p.id === item.productId);
    if (productIndex !== -1) {
      products[productIndex].stock -= item.quantity;
    }
  }
  
  writeJSONFile('orders.json', orders);
  writeJSONFile('products.json', products);
  
  res.json({ success: true, message: '订单创建成功', orders: newOrders });
});

router.get('/buyer', authenticate, requireBuyer, (req, res) => {
  const orders = readJSONFile('orders.json');
  const buyerOrders = orders
    .filter(o => o.buyerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, orders: buyerOrders });
});

router.get('/seller', authenticate, requireSeller, (req, res) => {
  const orders = readJSONFile('orders.json');
  const sellerOrders = orders
    .filter(o => o.sellerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, orders: sellerOrders });
});

router.get('/:id', authenticate, (req, res) => {
  const { id } = req.params;
  const orders = readJSONFile('orders.json');
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  if (order.buyerId !== req.user.id && order.sellerId !== req.user.id) {
    return res.status(403).json({ success: false, message: '无权查看此订单' });
  }
  
  res.json({ success: true, order });
});

router.post('/:id/pay', authenticate, requireBuyer, (req, res) => {
  const { id } = req.params;
  const orders = readJSONFile('orders.json');
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  const order = orders[orderIndex];
  
  if (order.buyerId !== req.user.id) {
    return res.status(403).json({ success: false, message: '无权操作此订单' });
  }
  
  if (order.status !== ORDER_STATUSES.PENDING_PAYMENT) {
    return res.status(400).json({ success: false, message: '订单状态不支持付款' });
  }
  
  orders[orderIndex].status = ORDER_STATUSES.PAID;
  orders[orderIndex].statusName = STATUS_NAMES[ORDER_STATUSES.PAID];
  orders[orderIndex].paidAt = new Date().toISOString();
  orders[orderIndex].updatedAt = new Date().toISOString();
  
  writeJSONFile('orders.json', orders);
  
  res.json({ success: true, message: '付款成功', order: orders[orderIndex] });
});

router.post('/:id/ship', authenticate, requireSeller, (req, res) => {
  const { id } = req.params;
  const orders = readJSONFile('orders.json');
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  const order = orders[orderIndex];
  
  if (order.sellerId !== req.user.id) {
    return res.status(403).json({ success: false, message: '无权操作此订单' });
  }
  
  if (order.status !== ORDER_STATUSES.PAID) {
    return res.status(400).json({ success: false, message: '订单状态不支持发货' });
  }
  
  orders[orderIndex].status = ORDER_STATUSES.SHIPPED;
  orders[orderIndex].statusName = STATUS_NAMES[ORDER_STATUSES.SHIPPED];
  orders[orderIndex].shippedAt = new Date().toISOString();
  orders[orderIndex].updatedAt = new Date().toISOString();
  
  writeJSONFile('orders.json', orders);
  
  res.json({ success: true, message: '发货成功', order: orders[orderIndex] });
});

router.post('/:id/receive', authenticate, requireBuyer, (req, res) => {
  const { id } = req.params;
  const orders = readJSONFile('orders.json');
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  const order = orders[orderIndex];
  
  if (order.buyerId !== req.user.id) {
    return res.status(403).json({ success: false, message: '无权操作此订单' });
  }
  
  if (order.status !== ORDER_STATUSES.SHIPPED) {
    return res.status(400).json({ success: false, message: '订单状态不支持确认收货' });
  }
  
  orders[orderIndex].status = ORDER_STATUSES.COMPLETED;
  orders[orderIndex].statusName = STATUS_NAMES[ORDER_STATUSES.COMPLETED];
  orders[orderIndex].completedAt = new Date().toISOString();
  orders[orderIndex].updatedAt = new Date().toISOString();
  
  writeJSONFile('orders.json', orders);
  
  res.json({ success: true, message: '确认收货成功', order: orders[orderIndex] });
});

router.post('/:id/cancel', authenticate, (req, res) => {
  const { id } = req.params;
  const orders = readJSONFile('orders.json');
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: '订单不存在' });
  }
  
  const order = orders[orderIndex];
  
  if (order.buyerId !== req.user.id && order.sellerId !== req.user.id) {
    return res.status(403).json({ success: false, message: '无权操作此订单' });
  }
  
  if (order.status === ORDER_STATUSES.CANCELLED || order.status === ORDER_STATUSES.COMPLETED) {
    return res.status(400).json({ success: false, message: '订单状态不支持取消' });
  }
  
  const products = readJSONFile('products.json');
  
  for (const item of order.items) {
    const productIndex = products.findIndex(p => p.id === item.productId);
    if (productIndex !== -1) {
      products[productIndex].stock += item.quantity;
    }
  }
  
  orders[orderIndex].status = ORDER_STATUSES.CANCELLED;
  orders[orderIndex].statusName = STATUS_NAMES[ORDER_STATUSES.CANCELLED];
  orders[orderIndex].cancelledAt = new Date().toISOString();
  orders[orderIndex].updatedAt = new Date().toISOString();
  
  writeJSONFile('orders.json', orders);
  writeJSONFile('products.json', products);
  
  res.json({ success: true, message: '订单已取消，库存已退回', order: orders[orderIndex] });
});

module.exports = router;
