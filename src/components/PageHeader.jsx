function PageHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">{title}</h1>
        {subtitle && <p className="mt-1 text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
    </div>
  )
}

export default PageHeader
