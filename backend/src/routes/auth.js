const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { readJSONFile, writeJSONFile } = require('../utils/fileStorage');

const router = express.Router();

router.post('/register', (req, res) => {
  const { username, password, role } = req.body;
  
  if (!username || !password || !role) {
    return res.status(400).json({ success: false, message: '用户名、密码和角色不能为空' });
  }
  
  if (role !== 'buyer' && role !== 'seller') {
    return res.status(400).json({ success: false, message: '角色必须是 buyer 或 seller' });
  }
  
  const users = readJSONFile('users.json');
  const existingUser = users.find(u => u.username === username);
  
  if (existingUser) {
    return res.status(400).json({ success: false, message: '用户名已存在' });
  }
  
  const hashedPassword = bcrypt.hashSync(password, 10);
  const newUser = {
    id: uuidv4(),
    username,
    password: hashedPassword,
    role,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  writeJSONFile('users.json', users);
  
  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ success: true, message: '注册成功', user: userWithoutPassword });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
  }
  
  const users = readJSONFile('users.json');
  const user = users.find(u => u.username === username);
  
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
  
  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, message: '登录成功', user: userWithoutPassword });
});

module.exports = router;
