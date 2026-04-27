<template>
  <div class="orders-page">
    <h2 class="page-title">订单管理</h2>

    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane label="全部订单" name="all" />
      <el-tab-pane label="待付款" name="pending_payment" />
      <el-tab-pane label="待发货" name="paid" />
      <el-tab-pane label="已发货" name="shipped" />
      <el-tab-pane label="已完成" name="completed" />
      <el-tab-pane label="已取消" name="cancelled" />
    </el-tabs>

    <div class="orders-list" v-loading="loading">
      <el-empty v-if="filteredOrders.length === 0" :description="emptyDescription" />

      <el-card v-for="order in filteredOrders" :key="order.id" class="order-card">
        <template #header>
          <div class="order-header">
            <span class="order-no">订单号：{{ order.orderNo }}</span>
            <span class="buyer-name">买家：{{ order.buyerName }}</span>
            <span class="order-time">{{ formatTime(order.createdAt) }}</span>
            <el-tag :type="getStatusType(order.status)" class="status-tag">
              {{ order.statusName }}
            </el-tag>
          </div>
        </template>

        <div class="order-items">
          <div v-for="item in order.items" :key="item.productId" class="order-item">
            <div class="item-image">
              <img v-if="item.productImage" :src="item.productImage" />
              <div v-else class="image-placeholder">
                <el-icon color="#c0c4cc"><Picture /></el-icon>
              </div>
            </div>
            <div class="item-info">
              <h4 class="item-name">{{ item.productName }}</h4>
              <p class="item-price">¥{{ item.productPrice }}</p>
              <p class="item-quantity">x {{ item.quantity }}</p>
            </div>
          </div>
        </div>

        <div class="order-footer">
          <div class="total-info">
            订单金额：<span class="total-amount">¥{{ order.totalAmount.toFixed(2) }}</span>
          </div>
          <div class="order-actions">
            <el-button
              v-if="order.status === 'paid'"
              type="primary"
              size="small"
              @click="handleShip(order)"
            >
              发货
            </el-button>
            <el-button
              v-if="order.status === 'pending_payment'"
              type="text"
              danger
              size="small"
              @click="handleCancel(order)"
            >
              取消订单
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getSellerOrders, shipOrder, cancelOrder } from '@/api/order'
import { Picture } from '@element-plus/icons-vue'

const loading = ref(false)
const activeTab = ref('all')
const orders = ref([])

const filteredOrders = computed(() => {
  if (activeTab.value === 'all') {
    return orders.value
  }
  return orders.value.filter(o => o.status === activeTab.value)
})

const emptyDescription = computed(() => {
  const descriptions = {
    all: '暂无订单',
    pending_payment: '暂无待付款订单',
    paid: '暂无待发货订单',
    shipped: '暂无已发货订单',
    completed: '暂无已完成订单',
    cancelled: '暂无已取消订单'
  }
  return descriptions[activeTab.value] || '暂无订单'
})

const getStatusType = (status) => {
  const types = {
    pending_payment: 'warning',
    paid: 'primary',
    pending_shipment: 'primary',
    shipped: 'info',
    completed: 'success',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

const formatTime = (time) => {
  if (!time) return ''
  return new Date(time).toLocaleString('zh-CN')
}

const fetchOrders = async () => {
  loading.value = true
  try {
    const res = await getSellerOrders()
    if (res.success) {
      orders.value = res.orders
    }
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
}

const handleShip = async (order) => {
  try {
    await ElMessageBox.confirm('确定要发货吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
    
    const res = await shipOrder(order.id)
    if (res.success) {
      ElMessage.success('发货成功')
      fetchOrders()
    }
  } catch {
  }
}

const handleCancel = async (order) => {
  try {
    await ElMessageBox.confirm('确定要取消订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const res = await cancelOrder(order.id)
    if (res.success) {
      ElMessage.success('订单已取消')
      fetchOrders()
    }
  } catch {
  }
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.orders-page {
  padding: 0;
  padding-bottom: 40px;
}

.page-title {
  font-size: 20px;
  color: #303133;
  margin-bottom: 20px;
}

.order-card {
  margin-bottom: 20px;
}

.order-header {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.order-no {
  font-weight: bold;
  color: #303133;
}

.buyer-name {
  color: #606266;
  font-size: 13px;
}

.order-time {
  color: #909399;
  font-size: 13px;
}

.status-tag {
  margin-left: auto;
}

.order-items {
  margin-bottom: 16px;
}

.order-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.order-item:last-child {
  border-bottom: none;
}

.item-image {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}

.item-price {
  font-size: 13px;
  color: #f56c6c;
  margin-bottom: 4px;
}

.item-quantity {
  font-size: 13px;
  color: #909399;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.total-info {
  color: #606266;
  font-size: 14px;
}

.total-amount {
  color: #f56c6c;
  font-size: 18px;
  font-weight: bold;
}

.order-actions {
  display: flex;
  gap: 12px;
}
</style>
