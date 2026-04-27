<template>
  <div class="product-detail-page">
    <el-button type="text" @click="goBack" class="back-btn">
      <el-icon><ArrowLeft /></el-icon>
      返回商品列表
    </el-button>

    <el-card v-loading="loading" class="detail-card">
      <el-row :gutter="40">
        <el-col :span="10">
          <div class="product-image">
            <img v-if="product.image" :src="product.image" :alt="product.name" />
            <div v-else class="image-placeholder">
              <el-icon :size="80" color="#c0c4cc"><Picture /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="14">
          <h2 class="product-name">{{ product.name }}</h2>
          <div class="product-meta">
            <span class="seller">商家：{{ product.sellerName }}</span>
            <span class="stock">库存：{{ product.stock }} 件</span>
          </div>
          <div class="price-section">
            <span class="price-label">价格</span>
            <span class="price-value">¥{{ product.price }}</span>
          </div>
          <div class="description-section">
            <h4>商品描述</h4>
            <p>{{ product.description || '暂无描述' }}</p>
          </div>
          <div class="action-section">
            <div class="quantity-control">
              <span class="label">数量：</span>
              <el-input-number
                v-model="quantity"
                :min="1"
                :max="product.stock || 1"
                :disabled="product.stock === 0"
              />
            </div>
            <div class="buttons">
              <el-button
                type="primary"
                size="large"
                :loading="addLoading"
                :disabled="product.stock === 0"
                @click="handleAddToCart"
              >
                加入购物车
              </el-button>
              <el-button
                type="danger"
                size="large"
                :loading="buyLoading"
                :disabled="product.stock === 0"
                @click="handleBuyNow"
              >
                立即购买
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getProduct } from '@/api/product'
import { addToCart } from '@/api/cart'
import { createOrder } from '@/api/order'
import { ArrowLeft, Picture } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const addLoading = ref(false)
const buyLoading = ref(false)
const product = ref({})
const quantity = ref(1)

const fetchProduct = async () => {
  const id = route.params.id
  if (!id) return

  loading.value = true
  try {
    const res = await getProduct(id)
    if (res.success) {
      product.value = res.product
    }
  } catch (error) {
    ElMessage.error('获取商品详情失败')
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const handleAddToCart = async () => {
  if (product.value.stock < quantity.value) {
    ElMessage.warning('库存不足')
    return
  }

  addLoading.value = true
  try {
    const res = await addToCart({
      productId: product.value.id,
      quantity: quantity.value
    })
    if (res.success) {
      ElMessage.success('已加入购物车')
    }
  } finally {
    addLoading.value = false
  }
}

const handleBuyNow = async () => {
  if (product.value.stock < quantity.value) {
    ElMessage.warning('库存不足')
    return
  }

  buyLoading.value = true
  try {
    const res = await createOrder({
      items: [{
        productId: product.value.id,
        quantity: quantity.value
      }]
    })
    if (res.success) {
      ElMessage.success('订单创建成功')
      router.push('/buyer/orders')
    }
  } catch (error) {
    ElMessage.error('创建订单失败')
  } finally {
    buyLoading.value = false
  }
}

onMounted(() => {
  fetchProduct()
})
</script>

<style scoped>
.product-detail-page {
  padding: 20px;
}

.back-btn {
  margin-bottom: 20px;
  font-size: 14px;
}

.detail-card {
  padding: 20px;
}

.product-image {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 8px;
}

.product-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-name {
  font-size: 22px;
  color: #303133;
  margin-bottom: 16px;
}

.product-meta {
  margin-bottom: 20px;
  color: #909399;
  font-size: 14px;
}

.product-meta span {
  margin-right: 20px;
}

.price-section {
  background: #fff7f7;
  padding: 16px;
  margin-bottom: 20px;
  border-radius: 4px;
}

.price-label {
  color: #909399;
  font-size: 14px;
}

.price-value {
  font-size: 28px;
  color: #f56c6c;
  font-weight: bold;
  margin-left: 10px;
}

.description-section {
  margin-bottom: 24px;
}

.description-section h4 {
  font-size: 16px;
  color: #303133;
  margin-bottom: 12px;
}

.description-section p {
  color: #606266;
  line-height: 1.6;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 10px;
}

.quantity-control .label {
  color: #606266;
}

.buttons {
  display: flex;
  gap: 16px;
}

.buttons .el-button {
  min-width: 120px;
}
</style>
