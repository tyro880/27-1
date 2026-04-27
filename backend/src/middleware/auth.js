const { readJSONFile } = require('../utils/fileStorage');

const authenticate = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({ success: false, message: '未登录，请先登录' });
  }
  
  const users = readJSONFile('users.json');
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(401).json({ success: false, message: '用户不存在' });
  }
  
  req.user = user;
  next();
};

const requireSeller = (req, res, next) => {
  if (req.user.role !== 'seller') {
    return res.status(403).json({ success: false, message: '需要商家权限' });
  }
  next();
};

const requireBuyer = (req, res, next) => {
  if (req.user.role !== 'buyer') {
    return res.status(403).json({ success: false, message: '需要买家权限' });
  }
  next();
};

module.exports = {
  authenticate,
  requireSeller,
  requireBuyer
};
