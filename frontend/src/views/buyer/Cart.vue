<template>
  <div class="cart-page">
    <h2 class="page-title">购物车</h2>

    <el-empty v-if="!loading && cartStore.cartItems.length === 0" description="购物车是空的" />

    <div v-else>
      <el-card v-for="group in cartStore.cartBySeller" :key="group.sellerId" class="seller-group">
        <template #header>
          <div class="seller-header">
            <el-icon><Shop /></el-icon>
            <span>{{ group.sellerName }}</span>
          </div>
        </template>

        <el-table
          :data="group.items"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column width="50">
            <template #default="scope">
              <el-checkbox
                :model-value="isSelected(scope.row)"
                @change="cartStore.toggleSelect(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="商品信息" min-width="300">
            <template #default="scope">
              <div class="product-info" @click="goDetail(scope.row.productId)">
                <div class="product-image">
                  <img v-if="scope.row.product?.image" :src="scope.row.product.image" />
                  <div v-else class="image-placeholder">
                    <el-icon color="#c0c4cc"><Picture /></el-icon>
                  </div>
                </div>
                <div class="product-detail">
                  <h4 class="product-name">{{ scope.row.product?.name }}</h4>
                  <p class="product-price">¥{{ scope.row.product?.price }}</p>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="单价" width="120" align="center">
            <template #default="scope">
              <span class="price">¥{{ scope.row.product?.price }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数量" width="150" align="center">
            <template #default="scope">
              <el-input-number
                v-model="scope.row.quantity"
                :min="1"
                :max="scope.row.product?.stock || 1"
                size="small"
                @change="handleQuantityChange(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="小计" width="120" align="center">
            <template #default="scope">
              <span class="subtotal">¥{{ (scope.row.product?.price * scope.row.quantity).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" align="center">
            <template #default="scope">
              <el-button type="text" danger @click="handleRemove(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <div class="cart-footer" v-if="cartStore.cartItems.length > 0">
        <div class="footer-left">
          <el-checkbox
            :model-value="cartStore.isAllSelected"
            @change="handleSelectAll"
          >
            全选
          </el-checkbox>
          <el-button type="text" danger @click="handleClearSelected" :disabled="cartStore.selectedCount === 0">
            删除选中
          </el-button>
        </div>
        <div class="footer-right">
          <span class="total-info">
            已选 <span class="count">{{ cartStore.selectedCount }}</span> 件商品
          </span>
          <span class="total-info">
            合计：<span class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
          </span>
          <el-button
            type="primary"
            size="large"
            :loading="submitLoading"
            :disabled="cartStore.selectedCount === 0"
            @click="handleSubmit"
          >
            结算
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCartStore } from '@/stores/cart'
import { createOrder } from '@/api/order'
import { Shop, Picture } from '@element-plus/icons-vue'

const router = useRouter()
const cartStore = useCartStore()

const loading = ref(false)
const submitLoading = ref(false)

const fetchCart = async () => {
  loading.value = true
  try {
    await cartStore.fetchCart()
  } finally {
    loading.value = false
  }
}

const isSelected = (item) => {
  return cartStore.selectedItems.some(i => i.id === item.id)
}

const handleSelectAll = (val) => {
  if (val) {
    cartStore.selectAll()
  } else {
    cartStore.deselectAll()
  }
}

const handleQuantityChange = async (row) => {
  await cartStore.updateItem(row.id, row.quantity)
}

const handleRemove = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await cartStore.removeItem(row.id)
    ElMessage.success('已删除')
  } catch {
  }
}

const handleClearSelected = async () => {
  if (cartStore.selectedCount === 0) return

  try {
    await ElMessageBox.confirm('确定要删除选中的商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const productIds = cartStore.selectedItems.map(i => i.productId)
    await cartStore.clearSelected(productIds)
    ElMessage.success('已删除')
  } catch {
  }
}

const goDetail = (id) => {
  router.push(`/buyer/product/${id}`)
}

const handleSubmit = async () => {
  if (cartStore.selectedCount === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }

  submitLoading.value = true
  try {
    const items = cartStore.selectedItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity
    }))

    const res = await createOrder({ items })
    if (res.success) {
      ElMessage.success('订单创建成功')
      const productIds = cartStore.selectedItems.map(i => i.productId)
      await cartStore.clearSelected(productIds)
      router.push('/buyer/orders')
    }
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  fetchCart()
})
</script>

<style scoped>
.cart-page {
  padding: 20px;
}

.page-title {
  font-size: 20px;
  color: #303133;
  margin-bottom: 20px;
}

.seller-group {
  margin-bottom: 20px;
}

.seller-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}

.product-info {
  display: flex;
  gap: 12px;
  cursor: pointer;
}

.product-image {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-detail {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}

.product-price {
  font-size: 14px;
  color: #f56c6c;
}

.price {
  color: #606266;
}

.subtotal {
  color: #f56c6c;
  font-weight: bold;
}

.cart-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 100;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.total-info {
  font-size: 14px;
  color: #606266;
}

.count, .total-price {
  color: #f56c6c;
  font-weight: bold;
}

.total-price {
  font-size: 20px;
}
</style>
