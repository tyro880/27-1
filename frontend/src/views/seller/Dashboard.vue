<template>
  <div class="dashboard-page">
    <h2 class="page-title">商家概览</h2>

    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff">
              <el-icon :size="30"><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.products }}</div>
              <div class="stat-label">商品数量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67c23a">
              <el-icon :size="30"><ShoppingCart /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalOrders }}</div>
              <div class="stat-label">总订单数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6a23c">
              <el-icon :size="30"><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingOrders }}</div>
              <div class="stat-label">待处理订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f56c6c">
              <el-icon :size="30"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ stats.totalAmount.toFixed(2) }}</div>
              <div class="stat-label">总销售额</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最新订单</span>
          </template>
          <el-table :data="recentOrders" style="width: 100%" v-loading="loading">
            <el-table-column prop="orderNo" label="订单号" />
            <el-table-column label="状态">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.statusName }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="totalAmount" label="金额">
              <template #default="scope">
                ¥{{ scope.row.totalAmount.toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
          <div class="view-more" @click="goOrders">
            查看全部订单 <el-icon><ArrowRight /></el-icon>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>快捷操作</span>
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="quick-action" @click="goAddProduct">
                <el-icon :size="40" color="#409eff"><CirclePlus /></el-icon>
                <span>上架商品</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="quick-action" @click="goProducts">
                <el-icon :size="40" color="#67c23a"><Goods /></el-icon>
                <span>商品管理</span>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getSellerProducts } from '@/api/product'
import { getSellerOrders } from '@/api/order'
import { Goods, ShoppingCart, Clock, Money, ArrowRight, CirclePlus } from '@element-plus/icons-vue'

const router = useRouter()

const loading = ref(false)
const recentOrders = ref([])
const stats = reactive({
  products: 0,
  totalOrders: 0,
  pendingOrders: 0,
  totalAmount: 0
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

const fetchData = async () => {
  loading.value = true
  try {
    const [productsRes, ordersRes] = await Promise.all([
      getSellerProducts(),
      getSellerOrders()
    ])

    if (productsRes.success) {
      stats.products = productsRes.products.length
    }

    if (ordersRes.success) {
      stats.totalOrders = ordersRes.orders.length
      stats.pendingOrders = ordersRes.orders.filter(o => 
        o.status === 'paid' || o.status === 'pending_shipment'
      ).length
      stats.totalAmount = ordersRes.orders
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.totalAmount, 0)
      recentOrders.value = ordersRes.orders.slice(0, 5)
    }
  } finally {
    loading.value = false
  }
}

const goAddProduct = () => {
  router.push('/seller/products')
}

const goProducts = () => {
  router.push('/seller/products')
}

const goOrders = () => {
  router.push('/seller/orders')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.dashboard-page {
  padding: 0;
}

.page-title {
  font-size: 20px;
  color: #303133;
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.view-more {
  margin-top: 16px;
  text-align: right;
  color: #409eff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}

.view-more:hover {
  color: #66b1ff;
}

.quick-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 30px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.quick-action:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.quick-action span {
  font-size: 14px;
  color: #606266;
}
</style>
