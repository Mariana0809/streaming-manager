import { useMemo, useState } from 'react'
import { usePlatforms } from '../hooks/usePlatforms'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { createPlatform, updatePlatform, deletePlatform } from '../services/platformsService'
import PlatformForm from '../components/PlatformForm'
import PlatformCard from '../components/PlatformCard'
import PlatformTable from '../components/PlatformTable'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import SidePanel from '../../../components/SidePanel'
import PageHeader from '../../../components/PageHeader'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import { IconPlatforms, IconPlusCircle, IconSearch, IconDashboard, IconTable } from '../../../components/icons'

function getStoredView() {
  try {
    return localStorage.getItem('platforms-view') === 'table' ? 'table' : 'cards'
  } catch {
    return 'cards'
  }
}

function PlatformsPage() {
  const confirm = useConfirm()
  const alert = useAlert()
  const { platforms, isLoading, error, refetch } = usePlatforms()
  const { accounts } = useAccounts()
  const [editingPlatform, setEditingPlatform] = useState(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [view, setViewState] = useState(getStoredView)

  function setView(next) {
    setViewState(next)
    try {
      localStorage.setItem('platforms-view', next)
    } catch {
      // localStorage puede fallar en modo privado del navegador; no es crítico
    }
  }

  function openCreatePanel() {
    setEditingPlatform(null)
    setActionError(null)
    setIsPanelOpen(true)
  }

  function openEditPanel(platform) {
    setEditingPlatform(platform)
    setActionError(null)
    setIsPanelOpen(true)
  }

  function closePanel() {
    setIsPanelOpen(false)
    setActionError(null)
  }

  async function handleSubmit(platformData) {
    setIsSubmitting(true)
    setActionError(null)
    try {
      if (editingPlatform) {
        await updatePlatform(editingPlatform.id, platformData)
      } else {
        await createPlatform(platformData)
      }
      await refetch()
      closePanel()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(platform) {
    const confirmed = await confirm({
      title: 'Eliminar plataforma',
      message: `¿Eliminar la plataforma ${platform.name}? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'danger',
    })
    if (!confirmed) return

    setDeletingId(platform.id)
    try {
      await deletePlatform(platform.id)
      await refetch()
    } catch (err) {
      await alert({ title: 'No se pudo eliminar', message: getFriendlyError(err) })
    } finally {
      setDeletingId(null)
    }
  }

  const filteredPlatforms = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return platforms
    return platforms.filter((platform) => platform.name.toLowerCase().includes(term))
  }, [platforms, search])

  // Cuántas cuentas usan cada plataforma, para mostrarlo en cada tarjeta.
  const accountCountByPlatform = useMemo(() => {
    const counts = new Map()
    for (const account of accounts) {
      counts.set(account.platform_id, (counts.get(account.platform_id) ?? 0) + 1)
    }
    return counts
  }, [accounts])

  if (isLoading) {
    return <PageLoader label="Cargando plataformas..." />
  }

  if (error) {
    return <ErrorState title="No fue posible cargar las plataformas" error={error} onRetry={refetch} />
  }

  return (
    <div>
      <PageHeader
        icon={IconPlatforms}
        title="Plataformas"
        subtitle="Los servicios de streaming que administra."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button onClick={openCreatePanel}>
          <IconPlusCircle />
          Nueva plataforma
        </Button>
        <div className="sm:max-w-xs sm:flex-1">
          <IconInput
            icon={IconSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar plataformas..."
          />
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-lg border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-900">
          <button
            type="button"
            onClick={() => setView('cards')}
            aria-label="Ver en tarjetas"
            aria-pressed={view === 'cards'}
            className={`rounded-md p-1.5 transition ${
              view === 'cards'
                ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400'
                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
            }`}
          >
            <IconDashboard className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('table')}
            aria-label="Ver en tabla"
            aria-pressed={view === 'table'}
            className={`rounded-md p-1.5 transition ${
              view === 'table'
                ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400'
                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
            }`}
          >
            <IconTable className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filteredPlatforms.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">
          {platforms.length === 0
            ? 'Todavía no hay plataformas cargadas.'
            : 'Ninguna plataforma coincide con la búsqueda.'}
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            Mostrando {filteredPlatforms.length} de {platforms.length} plataformas
          </p>
          {view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPlatforms.map((platform) => (
                <PlatformCard
                  key={platform.id}
                  platform={platform}
                  accountCount={accountCountByPlatform.get(platform.id) ?? 0}
                  onEdit={openEditPanel}
                  onDelete={handleDelete}
                  isDeleting={deletingId === platform.id}
                />
              ))}
            </div>
          ) : (
            <PlatformTable
              platforms={filteredPlatforms}
              accountCountByPlatform={accountCountByPlatform}
              onEdit={openEditPanel}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </>
      )}

      <SidePanel
        isOpen={isPanelOpen}
        onClose={closePanel}
        title={editingPlatform ? 'Editar plataforma' : 'Nueva plataforma'}
        description={
          editingPlatform
            ? 'Actualice el nombre o el ícono de esta plataforma.'
            : 'Complete la información para registrar una nueva plataforma.'
        }
      >
        {isPanelOpen && (
          <>
            <ErrorBanner error={actionError} className="mb-4" />
            <PlatformForm
              key={editingPlatform?.id ?? 'create'}
              initialValues={editingPlatform}
              submitLabel={editingPlatform ? 'Guardar cambios' : 'Agregar plataforma'}
              onSubmit={handleSubmit}
              onCancel={closePanel}
              isSubmitting={isSubmitting}
            />
          </>
        )}
      </SidePanel>
    </div>
  )
}

export default PlatformsPage
