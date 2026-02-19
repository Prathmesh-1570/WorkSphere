function Input({
  label,
  name,
  error,
  as = 'input',
  options = [],
  className = '',
  ...rest
}) {
  return (
    <div className={`form-field ${className}`.trim()}>
      {label ? <label htmlFor={name}>{label}</label> : null}
      {as === 'select' ? (
        <select id={name} name={name} {...rest}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea id={name} name={name} {...rest} />
      ) : (
        <input id={name} name={name} {...rest} />
      )}
      {error ? <span className="form-error">{error}</span> : null}
    </div>
  )
}

export default Input
