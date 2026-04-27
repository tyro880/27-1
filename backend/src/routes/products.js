const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readJSONFile, writeJSONFile } = require('../utils/fileStorage');
const { authenticate, requireSeller } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const products = readJSONFile('products.json');
  const activeProducts = products.filter(p => p.status === 'active');
  
  const sellers = readJSONFile('users.json').filter(u => u.role === 'seller');
  const productsWithSeller = activeProducts.map(p => {
    const seller = sellers.find(s => s.id === p.sellerId);
    return {
      ...p,
      sellerName: seller ? seller.username : '未知商家'
    };
  });
  
  res.json({ success: true, products: productsWithSeller });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const products = readJSONFile('products.json');
  const product = products.find(p => p.id === id);
  
  if (!product) {
    return res.status(404).json({ success: false, message: '商品不存在' });
  }
  
  const sellers = readJSONFile('users.json').filter(u => u.role === 'seller');
  const seller = sellers.find(s => s.id === product.sellerId);
  
  res.json({
    success: true,
    product: {
      ...product,
      sellerName: seller ? seller.username : '未知商家'
    }
  });
});

router.post('/', authenticate, requireSeller, (req, res) => {
  const { name, description, price, stock, image } = req.body;
  
  if (!name || !price || stock === undefined) {
    return res.status(400).json({ success: false, message: '商品名称、价格和库存不能为空' });
  }
  
  const products = readJSONFile('products.json');
  const newProduct = {
    id: uuidv4(),
    name,
    description: description || '',
    price: parseFloat(price),
    stock: parseInt(stock),
    image: image || '',
    sellerId: req.user.id,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  products.push(newProduct);
  writeJSONFile('products.json', products);
  
  res.json({ success: true, message: '商品上架成功', product: newProduct });
});

router.put('/:id', authenticate, requireSeller, (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, image, status } = req.body;
  
  const products = readJSONFile('products.json');
  const productIndex = products.findIndex(p => p.id === id);
  
  if (productIndex === -1) {
    return res.status(404).json({ success: false, message: '商品不存在' });
  }
  
  if (products[productIndex].sellerId !== req.user.id) {
    return res.status(403).json({ success: false, message: '只能修改自己的商品' });
  }
  
  if (name) products[productIndex].name = name;
  if (description !== undefined) products[productIndex].description = description;
  if (price) products[productIndex].price = parseFloat(price);
  if (stock !== undefined) products[productIndex].stock = parseInt(stock);
  if (image !== undefined) products[productIndex].image = image;
  if (status) products[productIndex].status = status;
  products[productIndex].updatedAt = new Date().toISOString();
  
  writeJSONFile('products.json', products);
  
  res.json({ success: true, message: '商品更新成功', product: products[productIndex] });
});

router.get('/seller/list', authenticate, requireSeller, (req, res) => {
  const products = readJSONFile('products.json');
  const sellerProducts = products.filter(p => p.sellerId === req.user.id);
  
  res.json({ success: true, products: sellerProducts });
});

module.exports = router;
