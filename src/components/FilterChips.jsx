import { selectedSolid, selectableHover } from '../utils/selectionStyles'

// Fila de "chips" para filtros rápidos (ej. Todas / No pagaron / Vencidas).
// El elegido usa el color de selección de la app, igual que el menú y las listas.
function FilterChips({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = value === option.value

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isSelected}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              isSelected
                ? selectedSolid
                : `border border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 ${selectableHover}`
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default FilterChips
