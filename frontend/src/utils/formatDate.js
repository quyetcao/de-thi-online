// Ngày theo giờ Việt Nam, ví dụ: 22/11/2026
export function formatDate(value) {
  const date = new Date(value)

  if (!value || Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date)
}
