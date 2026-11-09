import { getPlatformColors } from '../utils/platformColors'
import { getInitials } from '../utils/getInitials'

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
}

function PlatformIcon({ name, iconUrl, size = 'md' }) {
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt={name}
        className={`shrink-0 rounded-xl object-cover shadow-md ring-1 ring-black/5 ${SIZES[size]}`}
      />
    )
  }

  const { bg, text } = getPlatformColors(name)

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl font-bold shadow-md ring-1 ring-black/5 ${SIZES[size]} ${bg} ${text}`}
    >
      {getInitials(name)}
    </span>
  )
}

export default PlatformIcon
