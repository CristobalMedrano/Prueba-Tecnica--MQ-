"use client"

import { useCallback, useEffect, useState } from "react"

import { getBankMovements, getClients, getCollections, reconcileBankMovement } from "../api"
import ClientSelector from "../components/ClientSelector"
import ReconciliationForm from "../components/ReconciliationForm"
import SummaryBar from "../components/SummaryBar"
import { Alert, Button, HeaderActions, Page, PageHeader, Subtitle, Title, TitleGroup } from "../components/ui"
import type { BankMovement, Client, Collection, ReconciliationPayload } from "../types"

function toNumber(value: string | number): number {
  return Number(value || 0)
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado."
}

export default function ReconcilePage(): JSX.Element {
  const [clients, setClients] = useState<Client[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [bankMovements, setBankMovements] = useState<BankMovement[]>([])
  const [selectedClientId, setSelectedClientId] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [clientsData, collectionsData, bankMovementsData] = await Promise.all([
        getClients(),
        getCollections(),
        getBankMovements(),
      ])
      setClients(clientsData)
      setCollections(collectionsData)
      setBankMovements(bankMovementsData)
    } catch (caughtError) {
      setError(errorText(caughtError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    if (clients.length === 0) {
      setSelectedClientId("")
      return
    }

    if (!clients.some((client) => String(client.id) === selectedClientId)) {
      setSelectedClientId(String(clients[0].id))
    }
  }, [clients, selectedClientId])

  const selectedClient = clients.find((client) => String(client.id) === selectedClientId)
  const selectedClientNumber = Number(selectedClientId)
  const selectedCollections = collections.filter((collection) => collection.client === selectedClientNumber)
  const payableCollections = selectedCollections.filter((collection) => collection.estado !== "pagado")
  const availableMovements = bankMovements.filter(
    (movement) => movement.client === selectedClientNumber && toNumber(movement.monto_disponible) > 0,
  )
  const pendingAmountClp = payableCollections.reduce(
    (total, collection) => total + toNumber(collection.monto_pendiente_clp),
    0,
  )
  const isBusy = isLoading || isSaving

  async function handleReconcile(payload: ReconciliationPayload): Promise<void> {
    setIsSaving(true)
    setError(null)
    setMessage(null)

    try {
      await reconcileBankMovement(payload)
      await loadData()
      setMessage("Conciliación registrada.")
    } catch (caughtError) {
      setError(errorText(caughtError))
      throw caughtError
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Page>
      <PageHeader>
        <TitleGroup>
          <Title>Conciliar pago</Title>
          <Subtitle>Asigna un movimiento bancario a uno o más cobros del mismo cliente.</Subtitle>
        </TitleGroup>
        <HeaderActions>
          <ClientSelector
            clients={clients}
            selectedClientId={selectedClientId}
            disabled={isBusy}
            onChange={setSelectedClientId}
          />
          <Button type="button" onClick={() => void loadData()} disabled={isBusy}>
            Refrescar
          </Button>
        </HeaderActions>
      </PageHeader>

      {error && <Alert $tone="error">{error}</Alert>}
      {message && <Alert $tone="success">{message}</Alert>}
      {isLoading && <Alert $tone="success">Cargando datos...</Alert>}
      {!isLoading && clients.length === 0 && <Alert $tone="success">Crea datos base antes de conciliar.</Alert>}

      <SummaryBar
        client={selectedClient}
        pendingCount={payableCollections.length}
        availableMovementsCount={availableMovements.length}
        pendingAmountClp={pendingAmountClp}
      />
      <ReconciliationForm
        bankMovements={availableMovements}
        collections={payableCollections}
        disabled={isBusy}
        onSubmit={handleReconcile}
      />
    </Page>
  )
}
