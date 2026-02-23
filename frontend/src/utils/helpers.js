export const normalizeText = (value = '') => value.toString().trim().toLowerCase()

export const matchesSearch = (value, query) => normalizeText(value).includes(normalizeText(query))

export const paginate = (items, page = 1, pageSize = 10) => {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

export const formatPercent = (value = 0) => `${value}%`
