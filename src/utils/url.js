import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

const getStreamUrl = (id) => {
  const baseUrl = import.meta.env.VITE_API_URL
  return id ? `${baseUrl}/api/stream/${id}` : ''
}

const getImageUrl = (path) => {
  const baseUrl = import.meta.env.VITE_API_URL
  if (path) {
    // Normalize the path by replacing backslashes with forward slashes
    const normalizedPath = path.replace(/\\/g, '/')
    return `${baseUrl}/${normalizedPath}`
  }
  return ''
}

const formatTimeAgo = (date) => {
  if (!date) return ''

  const now = dayjs()
  const givenDate = dayjs(date)

  if (now.diff(givenDate, 'day') >= 1) {
    return givenDate.format('MM/DD/YYYY') // Show only the date after 24 hours
  }

  return givenDate.fromNow() // Show "now", "5 minutes ago", "yesterday", etc.
}

export { getImageUrl, getStreamUrl, formatTimeAgo }
