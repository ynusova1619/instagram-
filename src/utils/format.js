export function timeAgo(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  if (seconds < 60) return 'hozirgina'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} daqiqa oldin`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} soat oldin`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} kun oldin`
  return new Intl.DateTimeFormat('uz-UZ', { day: 'numeric', month: 'short' }).format(new Date(value))
}

export function friendlyError(error) {
  const message = error?.message || 'Kutilmagan xatolik yuz berdi.'
  if (/duplicate key|unique constraint/i.test(message)) return 'Bu username band. Boshqasini tanlang.'
  if (/invalid login credentials/i.test(message)) return 'Email yoki parol noto‘g‘ri.'
  if (/email not confirmed/i.test(message)) return 'Email manzilingizni tasdiqlang.'
  return message
}
