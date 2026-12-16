import http from './http'

export async function getProducts() {
  const { data } = await http.get('/products')
  return data
}

export async function getProduct(productId) {
  const { data } = await http.get(`/products/${productId}`)
  return data
}

export async function createProduct(product) {
  const now = new Date().toISOString()
  const { data } = await http.post('/products', {
    ...product, campaigns: [], createdAt: now, updatedAt: now,
  })
  return data
}

export async function updateProduct(productId, product) {
  const current = await getProduct(productId)
  if (!Array.isArray(current.campaigns) || !Array.isArray(current.variants)) {
    throw new Error('商品資料格式錯誤')
  }
  // 保留團購資料；有活動時保守鎖定商品名稱與既有規格名稱。
  if (current.campaigns.length && (
    product.name !== current.name || current.variants.some(variant =>
      !product.variants.some(next => next.id === variant.id && next.name === variant.name)
    )
  )) throw new Error('已有團購活動，不可變更既有名稱或移除規格')
  const { data } = await http.put(`/products/${productId}`, {
    ...current, ...product, id: current.id, campaigns: current.campaigns,
    createdAt: current.createdAt, updatedAt: new Date().toISOString(),
  })
  return data
}

export async function deleteProduct(productId) {
  const current = await getProduct(productId)
  if (!Array.isArray(current.campaigns) || current.campaigns.length) {
    throw new Error('商品已有團購關聯或資料異常，請改為停用')
  }
  const { data: orders } = await http.get('/orders')
  if (!Array.isArray(orders) || orders.some(o => o.productId === productId)) {
    throw new Error('商品已有訂單關聯或資料異常，請改為停用')
  }
  const { data } = await http.delete(`/products/${productId}`)
  return data
}
