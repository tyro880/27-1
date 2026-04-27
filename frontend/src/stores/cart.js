import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart } from '@/api/cart'

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref([])
  const selectedItems = ref([])

  const cartCount = computed(() => cartItems.value.length)
  
  const totalPrice = computed(() => {
    return selectedItems.value.reduce((sum, item) => {
      return sum + (item.product?.price || 0) * item.quantity
    }, 0)
  })

  const selectedCount = computed(() => {
    return selectedItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const cartBySeller = computed(() => {
    const grouped = {}
    for (const item of cartItems.value) {
      const sellerId = item.sellerId || 'unknown'
      if (!grouped[sellerId]) {
        grouped[sellerId] = {
          sellerId,
          sellerName: item.sellerName || '未知商家',
          items: []
        }
      }
      grouped[sellerId].items.push(item)
    }
    return Object.values(grouped)
  })

  const fetchCart = async () => {
    const res = await getCart()
    if (res.success) {
      cartItems.value = res.cart
      selectedItems.value = res.cart
    }
    return res
  }

  const addItem = async (productId, quantity) => {
    const res = await addToCart({ productId, quantity })
    if (res.success) {
      await fetchCart()
    }
    return res
  }

  const updateItem = async (id, quantity) => {
    const res = await updateCartItem(id, { quantity })
    if (res.success) {
      await fetchCart()
    }
    return res
  }

  const removeItem = async (id) => {
    const res = await removeFromCart(id)
    if (res.success) {
      await fetchCart()
    }
    return res
  }

  const clearSelected = async (productIds) => {
    const res = await clearCart(productIds)
    if (res.success) {
      await fetchCart()
    }
    return res
  }

  const toggleSelect = (item) => {
    const index = selectedItems.value.findIndex(i => i.id === item.id)
    if (index > -1) {
      selectedItems.value.splice(index, 1)
    } else {
      selectedItems.value.push(item)
    }
  }

  const selectAll = () => {
    selectedItems.value = [...cartItems.value]
  }

  const deselectAll = () => {
    selectedItems.value = []
  }

  const isAllSelected = computed(() => {
    return cartItems.value.length > 0 && selectedItems.value.length === cartItems.value.length
  })

  return {
    cartItems,
    selectedItems,
    cartCount,
    totalPrice,
    selectedCount,
    cartBySeller,
    isAllSelected,
    fetchCart,
    addItem,
    updateItem,
    removeItem,
    clearSelected,
    toggleSelect,
    selectAll,
    deselectAll
  }
})
