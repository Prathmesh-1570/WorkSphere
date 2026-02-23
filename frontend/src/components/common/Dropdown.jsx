function Dropdown({ label, value, options = [], onChange, name }) {
  return (
    <div className="form-field">
      {label ? <label htmlFor={name}>{label}</label> : null}
      <select id={name} name={name} value={value} onChange={onChange}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default Dropdown
