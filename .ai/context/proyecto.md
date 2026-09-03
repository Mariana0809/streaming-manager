# Contexto — El negocio

## Qué es MStream

Una revendedora de cuentas de streaming compra cuentas a proveedores mayoristas
(una cuenta de Netflix con 5 perfiles, por ejemplo) y revende cada perfil por
separado a clientes finales. MStream es el panel con el que lleva ese negocio.

Antes de MStream esto se llevaba en planillas. Los problemas que resuelve son
concretos:

- **Vencimientos que se pasan.** Un cliente vence, nadie lo nota, y se pierde la
  renovación o se le sigue dando servicio gratis.
- **Sobreventa de perfiles.** Se le asigna una cuenta a un sexto cliente cuando
  solo entran cinco, y alguien se queda afuera.
- **No saber si se está ganando.** El costo lo pone el proveedor por cuenta, el
  ingreso entra por cliente. Sin cruzarlos no se sabe el resultado del mes.
- **Datos sueltos.** La contraseña de la cuenta, el PIN del perfil y el nombre del
  perfil de cada cliente tienen que estar a mano para poder pasárselos.

## Quién lo usa

Una sola persona: la dueña del negocio. Esto define decisiones importantes:

- **No hay roles ni permisos por usuario.** Quien inicia sesión ve todo. Las
  políticas RLS solo distinguen entre "con sesión" y "sin sesión".
- **No hay auditoría de quién hizo qué.** Solo importa *qué* cambió, no quién.
- **La interfaz prioriza la velocidad sobre la protección.** Se muestran las
  contraseñas en pantalla a propósito: la usuaria las necesita para pasárselas al
  cliente por WhatsApp.
- **Se usa mucho desde el celular.** Todo tiene que funcionar en pantalla chica.

## Qué le importa a la usuaria, en orden

1. Qué vence pronto y quién no pagó (es lo primero que muestra el Dashboard).
2. Poder renovar en dos toques sin llenar un formulario.
3. Saber la ganancia del mes.
4. Encontrar rápido los datos de un cliente para pasárselos.

## Qué NO es MStream

- No es multiempresa ni multiusuario.
- No cobra: no tiene pasarela de pago. Los pagos se registran a mano, después de
  que la usuaria cobró por fuera.
- No manda mensajes a los clientes. El único aviso automático es para la usuaria,
  por Telegram.
- No maneja stock ni compras a proveedores.

## Tono

Español rioplatense **formal**. La aplicación trata de usted a quien la usa. Es un
sistema de trabajo, no una aplicación de consumo: es claro y directo, sin
familiaridad forzada ni jerga técnica.
