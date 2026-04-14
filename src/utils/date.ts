/** 返回今天的 'YYYY-MM-DD' 字符串 */
export function today(): string {
  return formatDate(new Date())
}

/** Date → 'YYYY-MM-DD' */
export function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 'YYYY-MM-DD' → Date */
export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 获取某月所有日期 'YYYY-MM-DD'[] */
export function getDaysInMonth(year: number, month: number): string[] {
  const days: string[] = []
  const date = new Date(year, month - 1, 1)
  while (date.getMonth() === month - 1) {
    days.push(formatDate(date))
    date.setDate(date.getDate() + 1)
  }
  return days
}

/** 友好显示日期，如"今天"、"昨天"或 "04/10" */
export function friendlyDate(dateStr: string): string {
  const t = today()
  if (dateStr === t) return '今天'
  const yesterday = formatDate(new Date(Date.now() - 86400000))
  if (dateStr === yesterday) return '昨天'
  const [, m, d] = dateStr.split('-')
  return `${m}/${d}`
}

/** 获取本周 7 天（周一到今天，不足则补全到周日）的日期数组 */
export function getCurrentWeekDays(): string[] {
  const days: string[] = []
  const now = new Date()
  // 周一为起点（0=周日，1=周一...6=周六）
  const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1
  const monday = new Date(now)
  monday.setDate(now.getDate() - dayOfWeek)
  monday.setHours(0, 0, 0, 0)
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    days.push(formatDate(d))
  }
  return days
}

/** 获取本月从1号到今天的日期数组 */
export function getCurrentMonthDays(): string[] {
  const now = new Date()
  return getDaysInMonth(now.getFullYear(), now.getMonth() + 1).filter(
    (d) => d <= formatDate(now)
  )
}

const WEEK_SHORT = ['一', '二', '三', '四', '五', '六', '日']
/** 'YYYY-MM-DD' → 周几短标签，如"一"、"二" */
export function weekDayLabel(dateStr: string): string {
  const d = parseDate(dateStr)
  const dow = d.getDay() // 0=日
  return WEEK_SHORT[dow === 0 ? 6 : dow - 1]
}
