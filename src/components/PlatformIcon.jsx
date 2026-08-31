import { getPlatformColors } from '../utils/platformColors'
import { getInitials } from '../utils/getInitials'

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
}

function PlatformIcon({ name, iconUrl, size = 'md' }) {
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt={name}
        className={`shrink-0 rounded-full object-cover ${SIZES[size]}`}
      />
    )
  }

  const { bg, text } = getPlatformColors(name)

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${SIZES[size]} ${bg} ${text}`}
    >
      {getInitials(name)}
    </span>
  )
}

export default PlatformIcon
