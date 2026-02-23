import { useState } from 'react'
import { FiFilter } from 'react-icons/fi'

function FiltersBar({ onFilterChange, filters = [] }) {
  const [activeFilters, setActiveFilters] = useState({})

  const handleFilterChange = (key, value) => {
    const newFilters = { ...activeFilters, [key]: value }
    setActiveFilters(newFilters)
    onFilterChange && onFilterChange(newFilters)
  }

  return (
    <div className="dash-filters-bar">
      <div className="dash-filters-icon">
        <FiFilter />
        <span>Filters</span>
      </div>
      <div className="dash-filters-list">
        {filters.map((filter) => (
          <div key={filter.key} className="dash-filter-item">
            <label className="dash-filter-label">{filter.label}</label>
            {filter.type === 'select' ? (
              <select
                className="dash-filter-select"
                value={activeFilters[filter.key] || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              >
                <option value="">All</option>
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : filter.type === 'date' ? (
              <input
                type="date"
                className="dash-filter-input"
                value={activeFilters[filter.key] || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              />
            ) : (
              <input
                type="text"
                className="dash-filter-input"
                placeholder={filter.placeholder}
                value={activeFilters[filter.key] || ''}
                onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default FiltersBar
