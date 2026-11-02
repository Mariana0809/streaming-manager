import { useRef } from 'react'
import { IconUpload } from './icons'

function FileInput({ onChange, preview, accept }) {
  const inputRef = useRef(null)

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-violet-200 bg-white p-4 text-left transition hover:border-violet-400 hover:bg-violet-50/60 dark:border-violet-500/25 dark:bg-gray-800/60 dark:hover:border-violet-500 dark:hover:bg-violet-500/5"
      >
        {preview ? (
          <img src={preview} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
            <IconUpload className="h-5 w-5" />
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-gray-700 dark:text-gray-200">
            {preview ? 'Cambiar imagen' : 'Elegir imagen'}
          </span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">PNG, JPG, WEBP o SVG · máximo 2 MB</span>
        </span>
      </button>

      <input ref={inputRef} type="file" accept={accept} onChange={onChange} className="hidden" />
    </>
  )
}

export default FileInput
