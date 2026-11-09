// Apertura de una escena fija, igual a la de "Medios de pago": un resplandor suave y el título
// grande al centro, con la indicación de seguir bajando. El título crece un poco y se va
// mientras las tarjetas llegan. Es decorativo (el encabezado real aparece al final), por eso
// va oculto a los lectores de pantalla. Usa la variable --p de la escena (ver useScrollScrub).
function StageIntro({ eyebrow, title, hint }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
      <span className="absolute h-[60vmin] w-[60vmin] rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-500/15" />

      <div
        style={{
          transform: 'scale(calc(0.9 + var(--p, 0) * 0.3))',
          opacity: 'clamp(0, calc((0.5 - var(--p, 0)) / 0.25), 1)',
        }}
        className="relative flex max-w-xl flex-col items-center px-6 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-600 dark:text-violet-300">{eyebrow}</p>
        <p className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-gray-900 sm:text-6xl dark:text-gray-50">
          {title}
        </p>
      </div>

      <p
        style={{ opacity: 'clamp(0, calc(1 - var(--p, 0) * 10), 1)' }}
        className="absolute bottom-8 text-xs font-bold uppercase tracking-[0.3em] text-gray-500 dark:text-gray-400"
      >
        {hint}
      </p>
    </div>
  )
}

export default StageIntro
