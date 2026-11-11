import PlatformIcon from '../../../components/PlatformIcon'

// Cupos por plataforma: cuántos perfiles hay ocupados y cuántos quedan libres, con una barra.
// `platforms` viene de getPlatformOccupancy.
function PlatformOccupancy({ platforms }) {
  return (
    <ul className="flex flex-col gap-4">
      {platforms.map((platform) => {
        const percent = platform.max > 0 ? Math.round((platform.used / platform.max) * 100) : 0

        return (
          <li key={platform.name}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <PlatformIcon name={platform.name} iconUrl={platform.iconUrl} size="sm" />
                <span className="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">{platform.name}</span>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  platform.free === 0
                    ? 'bg-gray-100 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                }`}
              >
                {platform.free === 0 ? 'Sin cupos' : platform.free === 1 ? '1 libre' : `${platform.free} libres`}
              </span>
            </div>
            <div
              role="img"
              aria-label={`${platform.name}: ${platform.used} de ${platform.max} perfiles ocupados`}
              className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
            >
              {/* Único estilo inline: el ancho depende del dato. */}
              <div className="h-2 rounded-full bg-violet-400 transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {platform.used} de {platform.max} perfiles ocupados
            </p>
          </li>
        )
      })}
    </ul>
  )
}

export default PlatformOccupancy
