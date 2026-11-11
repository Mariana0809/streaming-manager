import { useCallback, useEffect, useId, useRef, useState } from 'react'
import CountUp from '../../../components/CountUp'
import { IconLayers, IconMessage } from '../../../components/icons'
import { getButtonClass } from '../../../utils/buttonStyles'
import { formatPrice } from '../../../utils/formatPrice'
import { getInitials } from '../../../utils/getInitials'
import { getPlatformColors } from '../../../utils/platformColors'
import { buildOfferRequestUrl } from '../utils/requestUrl'

/* -------------------------------------------------------------------------- */
/*  Escenario: un balde de palomitas que se llena con las plataformas del      */
/*  combo. Al elegir otro combo, las plataformas salen disparadas y caen las   */
/*  nuevas. La animación es un pequeño bucle de física (gravedad, rebote y     */
/*  resortes) que escribe directo en el DOM, sin librerías.                    */
/* -------------------------------------------------------------------------- */

// Medidas del escenario (viewBox del SVG). El balde se dibuja con el origen en el centro de su base.
const W = 400
const H = 320
const CX = 200
const FLOOR = 262
const RIM = FLOOR - 150 // altura del borde del balde
const TOP_R = 76
const BOT_R = 56
const RY = 17

const GRAVITY = 2600
const RESTITUTION = 0.36
const KERNELS = 14
const ANGLES = [-0.14, 0.1, -0.06, 0.16, -0.1]

const f1 = (n) => Math.round(n * 10) / 10

// Palomitas del montón: posiciones fijas (x, y respecto del borde, radio).
const MOUND = [
  [-60, 6, 15], [-36, -2, 16], [-12, -6, 17], [12, -5, 17], [36, -1, 16], [58, 6, 15],
  [-48, 12, 14], [-22, 10, 15], [4, 11, 15], [30, 10, 14], [50, 13, 13],
]
const MOUND_BACK = [
  [-52, -14, 17], [-26, -24, 19], [0, -28, 20], [28, -23, 19], [50, -13, 17],
  [-38, -2, 16], [-8, -8, 18], [22, -6, 17],
]

function describe(offer, stamp) {
  const count = offer.platforms.length
  const size = count > 3 ? 42 : 50
  return offer.platforms.map((platform, index) => ({ key: `${stamp}-${platform.id}`, platform, size, index, count }))
}

// Dónde queda cada plataforma al final: repartidas sobre el borde, algo escalonadas.
function restSlot(index, count, size) {
  const gap = count === 1 ? 0 : Math.min(size + 8, 130 / (count - 1))
  return {
    x: CX + (index - (count - 1) / 2) * gap,
    y: RIM - 46 - (index % 2) * 12,
    a: ANGLES[index % ANGLES.length],
  }
}

function createWorld() {
  return {
    seq: 0,
    sim: new Map(),
    kernels: [],
    kernelEls: [],
    sq: 0,
    sqv: 0,
    rot: 0,
    rotv: 0,
    level: 0.5,
    target: 0.5,
    landed: 0,
    count: 0,
    scale: 1,
    raf: 0,
    els: {},
  }
}

function makeSim(descriptor, { reduce, wait }) {
  const slot = restSlot(descriptor.index, descriptor.count, descriptor.size)
  return {
    ...descriptor,
    tx: slot.x,
    ty: slot.y,
    ta: slot.a,
    x: reduce ? slot.x : slot.x + (Math.random() - 0.5) * 30,
    y: reduce ? slot.y : -50,
    vx: 0,
    vy: 0,
    a: reduce ? slot.a : (Math.random() - 0.5) * 1.8,
    va: (Math.random() - 0.5) * 5,
    sq: 0,
    sqv: 0,
    mode: reduce ? 'rest' : 'wait',
    wait,
    bounces: 0,
    landed: reduce,
    dead: false,
    el: null,
  }
}

function eject(world, tile) {
  tile.mode = 'eject'
  tile.vy = -(380 + Math.random() * 240)
  tile.vx = (tile.x - CX) * 2.2 + (Math.random() - 0.5) * 260
  tile.va = (Math.random() - 0.5) * 10
  world.sqv -= 2
}

function spawnKernels(world, x) {
  for (let i = 0; i < 6 && world.kernels.length < KERNELS; i++) {
    world.kernels.push({
      x: x + (Math.random() - 0.5) * 34,
      y: RIM - 30,
      vx: (Math.random() - 0.5) * 260,
      vy: -(200 + Math.random() * 220),
      r: 3 + Math.random() * 2.6,
    })
  }
}

// Avanza todo un cuadro. Devuelve true mientras algo siga moviéndose.
function stepWorld(world, dt) {
  let busy = false

  for (const tile of world.sim.values()) {
    if (tile.mode === 'wait') {
      tile.wait -= dt
      if (tile.wait <= 0) tile.mode = 'fall'
      busy = busy || tile.wait !== Infinity
      continue
    }

    if (tile.mode === 'fall') {
      busy = true
      tile.vy += GRAVITY * dt
      tile.y += tile.vy * dt
      tile.vx += (tile.tx - tile.x) * 6 * dt
      tile.vx *= Math.exp(-3 * dt)
      tile.x += tile.vx * dt
      tile.va += (-80 * (tile.a - tile.ta) - 11 * tile.va) * dt
      tile.a += tile.va * dt

      if (tile.y >= tile.ty && tile.vy > 0) {
        const impact = tile.vy
        tile.y = tile.ty
        if (tile.bounces < 2 && impact > 160) {
          tile.vy = -impact * RESTITUTION
          tile.bounces += 1
        } else {
          tile.vy = 0
          tile.mode = 'rest'
        }
        world.sqv += 5 * Math.min(1, impact / 900)
        world.rotv += ((tile.x - CX) / 60) * Math.min(1, impact / 900) * 40
        tile.sqv += 7 * Math.min(1, impact / 900)
        spawnKernels(world, tile.x)
        if (!tile.landed) {
          tile.landed = true
          world.landed += 1
          world.target = 0.5 + 0.5 * (world.landed / Math.max(1, world.count))
        }
      }
    } else if (tile.mode === 'rest') {
      tile.va += (-80 * (tile.a - tile.ta) - 11 * tile.va) * dt
      tile.a += tile.va * dt
      tile.x += (tile.tx - tile.x) * Math.min(1, dt * 8)
      if (Math.abs(tile.a - tile.ta) + Math.abs(tile.va) > 0.003) busy = true
    } else if (tile.mode === 'eject') {
      busy = true
      tile.vy += GRAVITY * dt
      tile.x += tile.vx * dt
      tile.y += tile.vy * dt
      tile.a += tile.va * dt
      if (tile.y > H + 80 || tile.x < -80 || tile.x > W + 80) tile.dead = true
    }
  }

  for (const tile of world.sim.values()) {
    if (tile.mode === 'wait') continue
    tile.sqv += (-260 * tile.sq - 13 * tile.sqv) * dt
    tile.sq += tile.sqv * dt
    if (Math.abs(tile.sq) + Math.abs(tile.sqv) > 0.003 && tile.mode !== 'eject') busy = true
  }

  for (let i = world.kernels.length - 1; i >= 0; i--) {
    const k = world.kernels[i]
    k.vy += 1900 * dt
    k.x += k.vx * dt
    k.y += k.vy * dt
    if (k.vy > 0 && k.y > RIM - 12) world.kernels.splice(i, 1)
  }
  if (world.kernels.length) busy = true

  // El balde se aplasta un poco al recibir un golpe y vuelve con resorte.
  world.sqv += (-220 * world.sq - 12 * world.sqv) * dt
  world.sq += world.sqv * dt
  world.rotv += (-160 * world.rot - 9 * world.rotv) * dt
  world.rot += world.rotv * dt
  if (Math.abs(world.sq) + Math.abs(world.sqv) + Math.abs(world.rot) + Math.abs(world.rotv) * 0.05 > 0.003) busy = true

  // El montón de palomitas sube a medida que llegan plataformas.
  world.level += (world.target - world.level) * Math.min(1, dt * 7)
  if (Math.abs(world.target - world.level) > 0.003) busy = true

  return busy
}

function renderWorld(world) {
  const { scale, els } = world

  for (const tile of world.sim.values()) {
    if (!tile.el) continue
    tile.el.style.opacity = tile.mode === 'wait' ? '0' : '1'
    const stretch = tile.mode === 'fall' ? Math.min(0.14, Math.abs(tile.vy) / 11000) : 0
    tile.el.style.transform = `translate(${f1(tile.x * scale)}px, ${f1(tile.y * scale)}px) translate(-50%, -50%) rotate(${tile.a.toFixed(3)}rad) scale(${(1 + tile.sq * 0.12 - stretch * 0.5).toFixed(3)}, ${(1 - tile.sq * 0.18 + stretch).toFixed(3)})`
  }

  const squash = `translate(${CX} ${FLOOR}) rotate(${world.rot.toFixed(3)}) scale(${(1 + world.sq * 0.06).toFixed(4)} ${(1 - world.sq * 0.25).toFixed(4)})`
  els.back?.setAttribute('transform', squash)
  els.front?.setAttribute('transform', squash)

  const lift = `translate(${CX} ${RIM + f1((1 - world.level) * 22)})`
  els.moundBack?.setAttribute('transform', lift)
  els.moundFront?.setAttribute('transform', lift)

  for (let i = 0; i < KERNELS; i++) {
    const el = world.kernelEls[i]
    if (!el) continue
    const k = world.kernels[i]
    if (!k) {
      el.setAttribute('r', '0')
      continue
    }
    el.setAttribute('cx', f1(k.x).toString())
    el.setAttribute('cy', f1(k.y).toString())
    el.setAttribute('r', k.r.toFixed(1))
  }
}

/* -------------------------------------------------------------------------- */
/*                                  Dibujo                                    */
/* -------------------------------------------------------------------------- */

const BUCKET_BODY = `M${-TOP_R} ${-150}A${TOP_R} ${RY} 0 0 0 ${TOP_R} ${-150}L${BOT_R} 0A${BOT_R} ${f1(BOT_R * 0.24)} 0 0 1 ${-BOT_R} 0Z`
const STRIPES = 8

function stripePath(i) {
  const f0 = i / STRIPES
  const f1b = (i + 1) / STRIPES
  const top = (f) => -TOP_R + 2 * TOP_R * f
  const bot = (f) => -BOT_R + 2 * BOT_R * f
  return `M${f1(top(f0))} -170L${f1(top(f1b))} -170L${f1(bot(f1b))} 6L${f1(bot(f0))} 6Z`
}

function Popcorn({ x, y, r }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff6dc" stroke="#f1d99b" strokeWidth={1.2} />
      <circle cx={x - r * 0.3} cy={y - r * 0.25} r={r * 0.4} fill="#fffdf2" />
      <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.3} fill="#f6d98a" opacity={0.8} />
    </g>
  )
}

// Una plataforma como ficha: su imagen, o sus iniciales sobre su color si no tiene.
function Tile({ platform, size }) {
  const { bg, text } = getPlatformColors(platform.name)

  return platform.iconUrl ? (
    <img
      src={platform.iconUrl}
      alt={platform.name}
      className="h-full w-full rounded-[22%] object-cover shadow-lg shadow-violet-950/30 ring-1 ring-black/10"
    />
  ) : (
    <span
      aria-hidden="true"
      style={{ fontSize: `${f1((size / W) * 100 * 0.34)}cqw` }}
      className={`flex h-full w-full items-center justify-center rounded-[22%] font-bold shadow-lg shadow-violet-950/30 ring-1 ring-black/10 ${bg} ${text}`}
    >
      {getInitials(platform.name)}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*                                Componente                                  */
/* -------------------------------------------------------------------------- */

// Combos publicados: a la izquierda la lista y a la derecha el balde de palomitas, que se llena
// con las plataformas del combo elegido. Se elige pasando el mouse, tocando o con las flechas.
function ComboShowcase({ offers, whatsappNumber, reduce = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gid = (name) => `combo${uid}-${name}`

  const [selectedId, setSelectedId] = useState(offers[0]?.id)
  const [sprites, setSprites] = useState(() => describe(offers[0], 0))
  const worldRef = useRef(createWorld())
  const stageRef = useRef(null)
  const listRef = useRef(null)
  const pillRef = useRef(null)
  const buttons = useRef([])

  const selected = offers.find((offer) => offer.id === selectedId) ?? offers[0]
  const selectedIndex = offers.findIndex((offer) => offer.id === selected.id)
  const requestUrl = buildOfferRequestUrl(whatsappNumber, selected)
  const savings = selected.savings

  const loop = useCallback(() => {
    const world = worldRef.current
    if (world.raf) return
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      const busy = stepWorld(world, dt)
      let removed = false
      for (const [key, tile] of world.sim) {
        if (tile.dead) {
          world.sim.delete(key)
          removed = true
        }
      }
      renderWorld(world)
      if (removed) setSprites((current) => current.filter((sprite) => world.sim.has(sprite.key)))
      world.raf = busy ? requestAnimationFrame(tick) : 0
    }
    world.raf = requestAnimationFrame(tick)
  }, [])

  // Las plataformas iniciales esperan a que la escena sea visible para caer.
  const start = useCallback(() => {
    const world = worldRef.current
    for (const tile of world.sim.values()) {
      if (tile.wait === Infinity) tile.wait = 0.25 + tile.index * 0.2
    }
    loop()
  }, [loop])

  const movePill = useCallback((index) => {
    const pill = pillRef.current
    const button = buttons.current[index]
    if (!pill || !button) return
    pill.style.transform = `translateY(${button.offsetTop}px)`
    pill.style.height = `${button.offsetHeight}px`
  }, [])

  useEffect(() => {
    const world = worldRef.current
    const stage = stageRef.current
    const measure = () => {
      world.scale = stage.clientWidth / W
      renderWorld(world)
    }
    measure()
    const observer = new ResizeObserver(() => {
      measure()
      movePill(selectedIndex)
    })
    observer.observe(stage)
    if (listRef.current) observer.observe(listRef.current)

    const first = describe(offers[0], 0)
    world.count = first.length
    world.landed = reduce ? first.length : 0
    world.target = reduce ? 1 : 0.5
    world.level = world.target
    for (const sprite of first) {
      if (!world.sim.has(sprite.key)) world.sim.set(sprite.key, makeSim(sprite, { reduce, wait: Infinity }))
    }
    renderWorld(world)

    // Dentro de la escena fija se espera a que se vea (la variable --p crece al bajar).
    let removeScroll = () => {}
    if (reduce) {
      loop()
    } else {
      const ready = () => {
        const p = parseFloat(getComputedStyle(stage).getPropertyValue('--p'))
        return Number.isNaN(p) || p > 0.5
      }
      if (ready()) {
        start()
      } else {
        const onScroll = () => {
          if (!ready()) return
          start()
          removeScroll()
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        removeScroll = () => window.removeEventListener('scroll', onScroll)
      }
    }

    return () => {
      removeScroll()
      observer.disconnect()
      cancelAnimationFrame(world.raf)
      world.raf = 0
    }
    // Solo al montar: después, los cambios los hace `select`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function register(key, element) {
    const tile = worldRef.current.sim.get(key)
    if (!tile || !element) return
    tile.el = element
    renderWorld(worldRef.current)
  }

  function select(id) {
    if (id === selected.id) return
    const world = worldRef.current
    const next = offers.find((offer) => offer.id === id)
    if (!next) return

    start()
    let hadTiles = false
    for (const tile of [...world.sim.values()]) {
      if (tile.mode === 'eject') continue
      hadTiles = true
      if (reduce) world.sim.delete(tile.key)
      else eject(world, tile)
    }

    world.seq += 1
    const descriptors = describe(next, world.seq)
    world.count = descriptors.length
    world.landed = reduce ? descriptors.length : 0
    world.target = reduce ? 1 : 0.45
    for (const sprite of descriptors) {
      world.sim.set(sprite.key, makeSim(sprite, { reduce, wait: (hadTiles ? 0.3 : 0.05) + sprite.index * 0.2 }))
    }

    setSelectedId(id)
    setSprites((current) => [...current.filter((sprite) => world.sim.has(sprite.key)), ...descriptors])
    movePill(offers.indexOf(next))
    loop()
  }

  function handleKeyDown(event) {
    let next = -1
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (selectedIndex + 1) % offers.length
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (selectedIndex - 1 + offers.length) % offers.length
    if (next < 0) return
    event.preventDefault()
    select(offers[next].id)
    buttons.current[next]?.focus()
  }

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-10">
      {/* Lista de combos */}
      <div
        ref={listRef}
        role="radiogroup"
        aria-label="Combos disponibles"
        onKeyDown={handleKeyDown}
        className="relative flex gap-2 overflow-x-auto pb-1 lg:max-h-[28rem] lg:flex-col lg:gap-1 lg:overflow-x-visible lg:overflow-y-auto lg:pb-0"
      >
        {/* Resaltado que se desliza hacia la opción elegida (solo en pantallas anchas) */}
        <span
          ref={(element) => {
            pillRef.current = element
            if (element) movePill(selectedIndex)
          }}
          aria-hidden="true"
          className="absolute inset-x-0 top-0 hidden rounded-2xl bg-white shadow-[0_14px_30px_-16px_rgba(76,29,149,0.45)] ring-1 ring-violet-200 transition-[transform,height] duration-300 ease-out motion-reduce:transition-none lg:block dark:bg-gray-900 dark:ring-violet-500/30"
        />
        {offers.map((offer, index) => {
          const active = offer.id === selected.id
          return (
            <button
              key={offer.id}
              ref={(element) => {
                buttons.current[index] = element
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              /* Solo si el mouse se movió de verdad: al hacer scroll la lista se desplaza bajo el puntero
                 y no debe cambiar de combo sola. */
              onPointerMove={(event) =>
                event.pointerType === 'mouse' && (event.movementX !== 0 || event.movementY !== 0) && select(offer.id)
              }
              onFocus={() => select(offer.id)}
              onClick={() => select(offer.id)}
              className={`group relative shrink-0 rounded-2xl px-5 py-3.5 text-left outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-violet-400 lg:shrink lg:px-6 lg:py-4 ${
                active ? 'bg-white shadow-md ring-1 ring-violet-200 lg:bg-transparent lg:shadow-none lg:ring-0 dark:bg-gray-900 dark:ring-violet-500/30' : ''
              }`}
            >
              <span
                className={`block text-lg font-extrabold leading-tight tracking-tight transition-colors duration-300 lg:text-2xl ${
                  active
                    ? 'text-gray-900 dark:text-gray-50'
                    : 'text-gray-900/45 group-hover:text-gray-900/75 dark:text-gray-50/45 dark:group-hover:text-gray-50/75'
                }`}
              >
                {offer.name}
              </span>
              <span
                className={`mt-0.5 block text-xs transition-colors duration-300 lg:text-[13px] ${
                  active ? 'text-violet-600 dark:text-violet-300' : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {offer.platforms.length} en 1
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-4">
        {/* Escenario */}
        <div
          ref={stageRef}
          style={{ containerType: 'inline-size' }}
          className="relative aspect-[5/4] w-full overflow-hidden rounded-[28px] bg-[radial-gradient(80%_70%_at_50%_40%,#ffffff_0%,#f3edff_50%,#e4d9fb_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_0_0_1px_rgba(124,58,237,0.1),0_30px_60px_-30px_rgba(76,29,149,0.45)] dark:bg-[radial-gradient(80%_70%_at_50%_40%,#2a1f4d_0%,#1b1433_55%,#120d24_100%)] dark:shadow-[inset_0_0_0_1px_rgba(167,139,250,0.15),0_30px_60px_-30px_rgba(0,0,0,0.6)]"
        >
          {/* Fondo y parte de atrás del balde */}
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <radialGradient id={gid('shadow')}>
                <stop offset="0" stopColor="#2e1065" stopOpacity="0.38" />
                <stop offset="1" stopColor="#2e1065" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={gid('cone')} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.28" />
                <stop offset="1" stopColor="#c4b5fd" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={gid('counter')} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.5" />
                <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.28" />
              </linearGradient>
            </defs>
            <path d={`M${CX - 50} 0L${CX + 50} 0L${CX + 170} ${FLOOR}L${CX - 170} ${FLOOR}Z`} fill={`url(#${gid('cone')})`} />
            <rect x="0" y={FLOOR - 4} width={W} height={H - FLOOR + 4} fill={`url(#${gid('counter')})`} />
            <rect x="0" y={FLOOR - 5} width={W} height="2" fill="white" opacity="0.5" />
            <ellipse cx={CX + 8} cy={FLOOR + 8} rx={BOT_R * 2} ry={16} fill={`url(#${gid('shadow')})`} />
            <g ref={(element) => { worldRef.current.els.back = element }}>
              <ellipse cx="0" cy="-150" rx={TOP_R} ry={RY} fill="#7f1d1d" />
              <ellipse cx="0" cy="-150" rx={TOP_R - 4} ry={RY - 3} fill="#5b1212" />
            </g>
            <g ref={(element) => { worldRef.current.els.moundBack = element }}>
              {MOUND_BACK.map(([x, y, r], index) => (
                <Popcorn key={index} x={x} y={y - 6} r={r} />
              ))}
            </g>
          </svg>

          {/* Plataformas: fichas que caen dentro del balde */}
          <div className="pointer-events-none absolute inset-0">
            {sprites.map((sprite) => (
              <div
                key={sprite.key}
                ref={(element) => register(sprite.key, element)}
                style={{ width: `${f1((sprite.size / W) * 100)}%`, opacity: 0 }}
                className="absolute left-0 top-0 aspect-square will-change-transform"
              >
                <Tile platform={sprite.platform} size={sprite.size} />
              </div>
            ))}
          </div>

          {/* Frente del balde y palomitas que saltan */}
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <clipPath id={gid('body')}>
                <path d={BUCKET_BODY} />
              </clipPath>
              <linearGradient id={gid('shade')} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#450a0a" stopOpacity="0.28" />
                <stop offset="0.28" stopColor="#ffffff" stopOpacity="0.28" />
                <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="1" stopColor="#450a0a" stopOpacity="0.38" />
              </linearGradient>
            </defs>
            <g ref={(element) => { worldRef.current.els.moundFront = element }}>
              {MOUND.map(([x, y, r], index) => (
                <Popcorn key={index} x={x} y={y} r={r} />
              ))}
            </g>
            <g ref={(element) => { worldRef.current.els.front = element }}>
              <path d={BUCKET_BODY} fill="#fffaf5" />
              <g clipPath={`url(#${gid('body')})`}>
                {Array.from({ length: STRIPES }, (_, i) => i % 2 === 0 && <path key={i} d={stripePath(i)} fill="#dc2626" />)}
                <rect x={-TOP_R - 4} y="-170" width={TOP_R * 2 + 8} height="180" fill={`url(#${gid('shade')})`} />
              </g>
              {/* Labio del borde */}
              <path
                d={`M${-TOP_R} -150A${TOP_R} ${RY} 0 0 0 ${TOP_R} -150`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d={`M${-TOP_R + 4} -147A${TOP_R - 4} ${RY - 2} 0 0 0 ${TOP_R - 4} -147`}
                fill="none"
                stroke="#fecaca"
                strokeWidth="1.4"
                opacity="0.7"
              />
              {/* Insignia de "play" */}
              <circle cx="0" cy="-75" r="21" fill="#ffffff" stroke="#fecaca" strokeWidth="1.5" />
              <path d="M-6 -86L13 -75L-6 -64Z" fill="#dc2626" />
            </g>
            <g>
              {Array.from({ length: KERNELS }, (_, i) => (
                <circle
                  key={i}
                  ref={(element) => {
                    worldRef.current.kernelEls[i] = element
                  }}
                  r="0"
                  fill="#fff6dc"
                  stroke="#f1d99b"
                  strokeWidth="1"
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Datos del combo elegido */}
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-3xl bg-white/80 p-5 shadow-lg shadow-violet-900/5 ring-1 ring-violet-200/70 dark:bg-gray-900/80 dark:ring-violet-500/20"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-gray-50">{selected.name}</h3>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:bg-violet-500/20 dark:text-violet-200">
                <IconLayers className="h-3 w-3" />
                Combo {selected.platforms.length} en 1
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <p className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
                <CountUp value={formatPrice(selected.price)} />
              </p>
              {savings > 0 && (
                <p className="text-sm text-gray-400 line-through dark:text-gray-500">{formatPrice(selected.separatePrice)}</p>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">por 30 días, todo en un solo pago</p>
            {selected.description && (
              <p className="mt-2 line-clamp-2 max-w-md text-sm text-gray-600 dark:text-gray-300">{selected.description}</p>
            )}
          </div>

          {requestUrl && (
            <a
              href={requestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={getButtonClass({ variant: 'primary', className: 'w-full sm:w-auto' })}
            >
              <IconMessage />
              Solicitar combo por WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default ComboShowcase
