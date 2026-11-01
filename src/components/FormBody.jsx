// Parte de un formulario que hace scroll, dentro de SidePanel. Los márgenes
// negativos devuelven el ancho que le quita el padding del panel, para que la
// barra de scroll quede en el borde y no pegada al contenido.
function FormBody({ children }) {
  return <div className="-mx-5 flex flex-1 flex-col gap-5 overflow-y-auto px-5 pb-6">{children}</div>
}

export default FormBody
