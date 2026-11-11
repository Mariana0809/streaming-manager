// Hace que su contenido aparezca con un desvanecimiento corto y un pequeño ascenso al abrir
// una pantalla. `delay` (ms) escalona varios elementos. Con "reducir movimiento" no se anima.
function FadeIn({ children, delay = 0, className = '', as: Tag = 'div' }) {
  return (
    <Tag
      style={{ animationDelay: `${delay}ms` }}
      className={`animate-fade-up motion-reduce:animate-none ${className}`}
    >
      {children}
    </Tag>
  )
}

export default FadeIn
