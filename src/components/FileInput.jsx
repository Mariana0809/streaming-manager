import { useRef } from 'react'
import { IconUpload } from './icons'

function FileInput({ onChange, preview, accept }) {
  const inputRef = useRef(null)

  return (
    <div className="flex items-center gap-3">
      {preview && <img src={preview} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex flex-1 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-left text-sm text-gray-600 shadow-sm transition hover:border-gray-400 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-700"
      >
        <IconUpload className="h-4 w-4 text-gray-400 dark:text-gray-500" />
        {preview ? 'Cambiar imagen' : 'Elegir imagen'}
      </button>

      <input ref={inputRef} type="file" accept={accept} onChange={onChange} className="hidden" />
    </div>
  )
}

export default FileInput
