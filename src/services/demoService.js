import http from './http'

export async function getDemoProducts() {
  const response = await http.get(
    `${import.meta.env.BASE_URL}demo/axios-test.json`,
    {
      baseURL: window.location.origin,
    },
  )

  if (!Array.isArray(response.data?.products)) {
    throw new Error('測試資料格式不正確')
  }

  return response.data.products
}