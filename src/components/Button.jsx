const VARIANTS = {
  primary: 'bg-violet-600 text-white shadow-sm hover:bg-violet-700 hover:shadow',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 hover:shadow',
  'outline-danger':
    'border border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-500/10',
  outline:
    'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800',
  ghost: 'text-gray-500 hover:text-gray-700 hover:underline dark:text-gray-400 dark:hover:text-gray-200',
}

function Button({ variant = 'primary', className = '', ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50'

  return <button className={`${base} ${VARIANTS[variant]} ${className}`} {...props} />
}

export default Button
