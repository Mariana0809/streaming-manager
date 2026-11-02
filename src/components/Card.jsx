// La franja violeta del borde superior aparece al pasar el mouse.
function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-linear-to-r before:from-violet-500 before:to-indigo-500 before:opacity-0 before:transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-600/10 hover:before:opacity-100 dark:border-violet-500/15 dark:bg-gray-900 dark:hover:border-violet-500/40 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
