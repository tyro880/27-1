const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readJSONFile, writeJSONFile } = require('../utils/fileStorage');
const { authenticate, requireBuyer } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, requireBuyer, (req, res) => {
  const carts = readJSONFile('carts.json');
  const userCart = carts.filter(c => c.buyerId === req.user.id);
  
  const products = readJSONFile('products.json');
  const sellers = readJSONFile('users.json').filter(u => u.role === 'seller');
  
  const cartWithDetails = userCart.map(item => {
    const product = products.find(p => p.id === item.productId);
    const seller = sellers.find(s => s.id === product?.sellerId);
    
    return {
      ...item,
      product: product ? {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        status: product.status
      } : null,
      sellerId: product?.sellerId,
      sellerName: seller?.username
    };
  });
  
  const validCartItems = cartWithDetails.filter(item => 
    item.product && item.product.status === 'active' && item.product.stock > 0
  );
  
  res.json({ success: true, cart: validCartItems });
});

router.post('/add', authenticate, requireBuyer, (req, res) => {
  const { productId, quantity } = req.body;
  
  if (!productId || !quantity) {
    return res.status(400).json({ success: false, message: '商品ID和数量不能为空' });
  }
  
  const products = readJSONFile('products.json');
  const product = products.find(p => p.id === productId);
  
  if (!product || product.status !== 'active') {
    return res.status(404).json({ success: false, message: '商品不存在或已下架' });
  }
  
  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: '库存不足' });
  }
  
  const carts = readJSONFile('carts.json');
  const existingItem = carts.find(c => c.buyerId === req.user.id && c.productId === productId);
  
  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (product.stock < newQuantity) {
      return res.status(400).json({ success: false, message: '库存不足' });
    }
    existingItem.quantity = newQuantity;
    existingItem.updatedAt = new Date().toISOString();
  } else {
    carts.push({
      id: uuidv4(),
      buyerId: req.user.id,
      productId,
      quantity: parseInt(quantity),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  
  writeJSONFile('carts.json', carts);
  res.json({ success: true, message: '已添加到购物车' });
});

router.put('/:id', authenticate, requireBuyer, (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  
  if (quantity === undefined) {
    return res.status(400).json({ success: false, message: '数量不能为空' });
  }
  
  const carts = readJSONFile('carts.json');
  const cartIndex = carts.findIndex(c => c.id === id && c.buyerId === req.user.id);
  
  if (cartIndex === -1) {
    return res.status(404).json({ success: false, message: '购物车项不存在' });
  }
  
  const products = readJSONFile('products.json');
  const product = products.find(p => p.id === carts[cartIndex].productId);
  
  if (quantity <= 0) {
    carts.splice(cartIndex, 1);
    writeJSONFile('carts.json', carts);
    return res.json({ success: true, message: '已从购物车移除' });
  }
  
  if (!product || product.stock < quantity) {
    return res.status(400).json({ success: false, message: '库存不足' });
  }
  
  carts[cartIndex].quantity = parseInt(quantity);
  carts[cartIndex].updatedAt = new Date().toISOString();
  
  writeJSONFile('carts.json', carts);
  res.json({ success: true, message: '购物车已更新' });
});

router.delete('/:id', authenticate, requireBuyer, (req, res) => {
  const { id } = req.params;
  
  const carts = readJSONFile('carts.json');
  const cartIndex = carts.findIndex(c => c.id === id && c.buyerId === req.user.id);
  
  if (cartIndex === -1) {
    return res.status(404).json({ success: false, message: '购物车项不存在' });
  }
  
  carts.splice(cartIndex, 1);
  writeJSONFile('carts.json', carts);
  
  res.json({ success: true, message: '已从购物车移除' });
});

router.post('/clear', authenticate, requireBuyer, (req, res) => {
  const { productIds } = req.body;
  
  if (!productIds || !Array.isArray(productIds)) {
    return res.status(400).json({ success: false, message: '请提供要删除的商品ID列表' });
  }
  
  const carts = readJSONFile('carts.json');
  const filteredCarts = carts.filter(c => 
    !(c.buyerId === req.user.id && productIds.includes(c.productId))
  );
  
  writeJSONFile('carts.json', filteredCarts);
  res.json({ success: true, message: '购物车已更新' });
});

module.exports = router;
