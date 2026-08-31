function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
