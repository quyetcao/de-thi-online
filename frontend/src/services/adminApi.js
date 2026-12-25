const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Gọi các API có sẵn của backend với token đăng nhập
export async function adminGet(path) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  })
  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Không thể tải dữ liệu')
  }

  return result.data
}

export async function getQuestionCount(examId) {
  const data = await adminGet(`/api/admin/exams/${examId}/questions`)

  return data.questions.length
}
