"use client"

import { useCallback, useEffect, useState } from "react"

import { getBankMovements, getClients, getCollections } from "./api"
import ClientSelector from "./components/ClientSelector"
import CollectionsHistory from "./components/CollectionsHistory"
import SummaryBar from "./components/SummaryBar"
import { Alert, Button, HeaderActions, Page, PageHeader, Subtitle, Title, TitleGroup } from "./components/ui"
import type { BankMovement, Client, Collection } from "./types"

function toNumber(value: string | number): number {
  return Number(value || 0)
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado."
}

export default function TasksPage(): JSX.Element {
  const [clients, setClients] = useState<Client[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [bankMovements, setBankMovements] = useState<BankMovement[]>([])
  const [selectedClientId, setSelectedClientId] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

  return (
    <Page>
      <PageHeader>
        <TitleGroup>
          <Title>Histórico de cobros</Title>
          <Subtitle>Estado de cobros, pagos aplicados y saldo a favor por cliente.</Subtitle>
        </TitleGroup>
        <HeaderActions>
          <ClientSelector
            clients={clients}
            selectedClientId={selectedClientId}
            disabled={isLoading}
            onChange={setSelectedClientId}
          />
          <Button type="button" onClick={() => void loadData()} disabled={isLoading}>
            Refrescar
          </Button>
        </HeaderActions>
      </PageHeader>

      {error && <Alert $tone="error">{error}</Alert>}
      {isLoading && <Alert $tone="success">Cargando datos...</Alert>}
      {!isLoading && clients.length === 0 && <Alert $tone="success">Crea el primer cliente en Datos base.</Alert>}

      <SummaryBar
        client={selectedClient}
        pendingCount={payableCollections.length}
        availableMovementsCount={availableMovements.length}
        pendingAmountClp={pendingAmountClp}
      />
      <CollectionsHistory collections={selectedCollections} />
    </Page>
  )
}
