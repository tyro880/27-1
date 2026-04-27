<template>
  <div class="home-page">
    <div class="page-header">
      <h2>全部商品</h2>
    </div>
    
    <el-empty v-if="loading && products.length === 0" description="加载中..." />
    
    <div v-else-if="products.length === 0" class="empty-state">
      <el-empty description="暂无商品" />
    </div>
    
    <el-row :gutter="20" v-else>
      <el-col :span="6" v-for="product in products" :key="product.id">
        <el-card class="product-card" shadow="hover" @click="goDetail(product.id)">
          <div class="product-image">
            <img v-if="product.image" :src="product.image" :alt="product.name" />
            <div v-else class="image-placeholder">
              <el-icon :size="48" color="#c0c4cc"><Picture /></el-icon>
            </div>
          </div>
          <div class="product-info">
            <h4 class="product-name">{{ product.name }}</h4>
            <p class="product-description">{{ product.description || '暂无描述' }}</p>
            <div class="product-footer">
              <span class="product-price">¥{{ product.price }}</span>
              <span class="product-stock">库存: {{ product.stock }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getProducts } from '@/api/product'
import { Picture } from '@element-plus/icons-vue'

const router = useRouter()

const loading = ref(false)
const products = ref([])

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await getProducts()
    if (res.success) {
      products.value = res.products
    }
  } catch (error) {
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

const goDetail = (id) => {
  router.push(`/buyer/product/${id}`)
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.home-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 20px;
  color: #303133;
}

.product-card {
  margin-bottom: 20px;
  cursor: pointer;
}

.product-image {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  overflow: hidden;
}

.product-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: cover;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-info {
  padding: 10px 0;
}

.product-name {
  font-size: 16px;
  color: #303133;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-description {
  font-size: 13px;
  color: #909399;
  margin-bottom: 10px;
  height: 36px;
  line-height: 18px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.product-stock {
  font-size: 13px;
  color: #909399;
}

.empty-state {
  margin-top: 100px;
}
</style>
