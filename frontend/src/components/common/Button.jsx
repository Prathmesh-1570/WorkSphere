function Button({ children, label, type = 'button', variant = 'primary', className = '', ...rest }) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`.trim()} {...rest}>
      {children ?? label}
    </button>
  )
}

export default Button
