"use client"

import { useCallback, useEffect, useState } from "react"
import styled from "styled-components"

import {
  createBankMovement,
  createClient,
  createCollection,
  createContract,
  getClients,
  getContracts,
} from "../api"
import BankMovementForm from "../components/BankMovementForm"
import ClientForm from "../components/ClientForm"
import CollectionForm from "../components/CollectionForm"
import ContractForm from "../components/ContractForm"
import { Alert, Button, HeaderActions, Page, PageHeader, Subtitle, Title, TitleGroup } from "../components/ui"
import type {
  Client,
  Contract,
  CreateBankMovementPayload,
  CreateClientPayload,
  CreateCollectionPayload,
  CreateContractPayload,
} from "../types"

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.875rem;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado."
}

export default function SetupPage(): JSX.Element {
  const [clients, setClients] = useState<Client[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [clientsData, contractsData] = await Promise.all([getClients(), getContracts()])
      setClients(clientsData)
      setContracts(contractsData)
    } catch (caughtError) {
      setError(errorText(caughtError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const isBusy = isLoading || isSaving

  async function runMutation(messageOnSuccess: string, action: () => Promise<void>): Promise<void> {
    setIsSaving(true)
    setError(null)
    setMessage(null)

    try {
      await action()
      await loadData()
      setMessage(messageOnSuccess)
    } catch (caughtError) {
      setError(errorText(caughtError))
      throw caughtError
    } finally {
      setIsSaving(false)
    }
  }

  async function handleCreateClient(payload: CreateClientPayload): Promise<void> {
    await runMutation("Cliente creado.", async () => {
      await createClient(payload)
    })
  }

  async function handleCreateContract(payload: CreateContractPayload): Promise<void> {
    await runMutation("Contrato creado.", async () => {
      await createContract(payload)
    })
  }

  async function handleCreateCollection(payload: CreateCollectionPayload): Promise<void> {
    await runMutation("Cobro creado.", async () => {
      await createCollection(payload)
    })
  }

  async function handleCreateBankMovement(payload: CreateBankMovementPayload): Promise<void> {
    await runMutation("Movimiento creado.", async () => {
      await createBankMovement(payload)
    })
  }

  return (
    <Page>
      <PageHeader>
        <TitleGroup>
          <Title>Datos base</Title>
          <Subtitle>Registra clientes, contratos, cobros y pagos bancarios.</Subtitle>
        </TitleGroup>
        <HeaderActions>
          <Button type="button" onClick={() => void loadData()} disabled={isBusy}>
            Refrescar
          </Button>
        </HeaderActions>
      </PageHeader>

      {error && <Alert $tone="error">{error}</Alert>}
      {message && <Alert $tone="success">{message}</Alert>}
      {isLoading && <Alert $tone="success">Cargando datos...</Alert>}

      <FormGrid>
        <ClientForm disabled={isBusy} onSubmit={handleCreateClient} />
        <ContractForm
          clients={clients}
          disabled={isBusy}
          onSubmit={handleCreateContract}
        />
        <CollectionForm
          contracts={contracts}
          disabled={isBusy}
          onSubmit={handleCreateCollection}
        />
        <BankMovementForm
          clients={clients}
          disabled={isBusy}
          onSubmit={handleCreateBankMovement}
        />
      </FormGrid>
    </Page>
  )
}
