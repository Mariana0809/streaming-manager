# Flujo — Corrección de bug

De "no funciona" al test que impide que vuelva.

## 1 · Reproducir — Arquitecto

**No se arregla lo que no se pudo reproducir.** Primero:

- ¿Qué se hizo exactamente? ¿En qué pantalla?
- ¿Qué se esperaba y qué pasó?
- ¿Pasa siempre o solo a veces? ¿Con un registro puntual o con todos?
- ¿Hay algo en la consola del navegador?

Si no se puede reproducir, se dice y se pide el dato que falta. No se cambia código
a ciegas.

## 2 · Localizar — Arquitecto

Se recorren las capas **de arriba hacia abajo**, que es el orden en que más rápido
se descarta:

| Pregunta | Si la respuesta es "sí" | Si es "no" |
|---|---|---|
| ¿El dato está bien pero se ve mal? | Es la UI | seguir bajando |
| ¿La página recibe el dato? | Es la página o el hook | seguir bajando |
| ¿El servicio lo trae? | Es el `select` o el filtro | seguir bajando |
| ¿Está en la base? | Es RLS o el esquema | el dato nunca se guardó |

Herramientas: la pestaña de red del navegador para ver la respuesta cruda de
PostgREST, y el SQL Editor de Supabase para consultar la tabla directamente.

## 3 · Sospechas frecuentes

Antes de investigar a fondo, descartar las causas que ya se conocen:

| Síntoma | Causa habitual |
|---|---|
| El dato aparece en la lista y desaparece al guardar | El `select` del `update` no trae la misma relación que el de la lista |
| Un campo llega `undefined` | La columna no se pidió en el `select` anidado |
| La consulta devuelve `[]` sin ningún error | Falta la política RLS |
| El precio 0 se muestra como el de lista | Se resolvió con `\|\|` en vez de comprobar `null` |
| La fecha aparece corrida un día | Se usó `toISOString()` en vez de `toDateString()` |
| Al editar aparecen los datos del registro anterior | Falta `key` en el formulario del panel |
| Al borrar se bloquean todas las filas | Se usó un booleano global en vez de `deletingId` |
| El error de la vez anterior sigue visible | Falta `setError(null)` al recibir datos, o al abrir el panel |
| Se rompe solo en el celular | Falta `min-w-0` en el contenedor del texto con `truncate` |
| Rompe en modo privado del navegador | `localStorage` sin `try/catch` |
| El cupo rechaza al editar sin haber cambiado la cuenta | La suscripción se está contando a sí misma |
| El formulario acepta algo que el servicio rechaza | La validación quedó solo en el formulario |

## 4 · Escribir el test que falla — Testing

**Antes de arreglar.** El test tiene que reproducir el bug y fallar por el motivo
correcto, no por otro. Confirmar que efectivamente falla antes de seguir.

Si el bug está en una capa sin tests (un componente), se documenta como tal: el
arreglo va sin test y se dice explícitamente en el informe.

## 5 · Arreglar — el especialista del área

El arreglo lo hace el agente dueño de esa capa. **La corrección es mínima y
apuntada a la causa.** Prohibido:

- Aprovechar para refactorizar alrededor.
- "Mejorar de paso" código que no tiene que ver con el bug.
- Tapar el síntoma sin entender la causa (un `?? 0`, un `try/catch` vacío).

Si al arreglar aparece otro problema, se anota y se informa. No se arregla en la
misma tanda sin avisar.

## 6 · Verificar — Revisión Final

- [ ] El test nuevo pasa.
- [ ] **Toda** la batería sigue pasando (un arreglo que rompe otra cosa no es un
      arreglo).
- [ ] `npm run lint` pasa.
- [ ] Se reprodujeron a mano los pasos originales y ahora funciona.
- [ ] Se revisó si el mismo error existe en otro lado. Este proyecto es muy
      repetitivo: un bug en `useClients` probablemente está también en los otros
      cuatro hooks iguales.

Ese último punto es el que más valor agrega. Si el bug es de patrón, se corrige en
todas las copias, y eso se informa.

## 7 · Informe

```
SINTOMA:     <lo que se veia>
CAUSA:       <por que pasaba, en una frase>
ARREGLO:     <que se cambio, con el archivo y la linea>
ALCANCE:     <si estaba replicado en otros archivos y cuales se corrigieron>
TEST:        <el test que ahora lo cubre, o "sin test: <motivo>">
VERIFICADO:  <resultado real de lint y test, y la prueba manual>
```
