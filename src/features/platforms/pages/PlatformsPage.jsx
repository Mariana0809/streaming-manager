import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlatforms } from '../hooks/usePlatforms'
import { useAccounts } from '../../accounts/hooks/useAccounts'
import { createPlatform, updatePlatform, deletePlatform } from '../services/platformsService'
import PlatformForm from '../components/PlatformForm'
import Card from '../../../components/Card'
import PlatformIcon from '../../../components/PlatformIcon'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import SidePanel from '../../../components/SidePanel'
import PageHeader from '../../../components/PageHeader'
import { useConfirm, useAlert } from '../../../components/ConfirmProvider'
import PageLoader from '../../../components/PageLoader'
import ErrorState from '../../../components/ErrorState'
import ErrorBanner from '../../../components/ErrorBanner'
import { getFriendlyError } from '../../../utils/errors'
import Spinner from '../../../components/Spinner'
import { IconPlatforms, IconPencil, IconTrash, IconPlusCircle, IconSearch } from '../../../components/icons'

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
      </div>

      {filteredPlatforms.length === 0 ? (
        <p className="text-gray-500">
          {platforms.length === 0
            ? 'Todavía no hay plataformas cargadas.'
            : 'Ninguna plataforma coincide con la búsqueda.'}
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500">
            Mostrando {filteredPlatforms.length} de {platforms.length} plataformas
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlatforms.map((platform) => {
              const accountCount = accountCountByPlatform.get(platform.id) ?? 0
              return (
                <Card key={platform.id} className="flex flex-col gap-3 p-5">
                  <Link to={`/plataformas/${platform.id}`} className="flex min-w-0 items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <PlatformIcon name={platform.name} iconUrl={platform.icon_url} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900 hover:text-violet-600">{platform.name}</p>
                        <p className="text-sm text-gray-500">
                          {accountCount === 0
                            ? 'Sin cuentas asociadas'
                            : accountCount === 1
                              ? '1 cuenta asociada'
                              : `${accountCount} cuentas asociadas`}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-lg font-bold text-gray-900">${platform.sale_price}</p>
                  </Link>
                  <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <Button
                      variant="ghost"
                      onClick={() => openEditPanel(platform)}
                      className="!px-2"
                      aria-label={`Editar ${platform.name}`}
                    >
                      <IconPencil />
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => handleDelete(platform)}
                      disabled={deletingId === platform.id}
                      className="!px-2"
                      aria-label={`Eliminar ${platform.name}`}
                    >
                      {deletingId === platform.id ? <Spinner /> : <IconTrash />}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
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
