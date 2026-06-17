import type {
  BankMovement,
  Client,
  Collection,
  Contract,
  CreateBankMovementPayload,
  CreateClientPayload,
  CreateCollectionPayload,
  CreateContractPayload,
  ReconciliationPayload,
  ReconciliationResponse,
} from "./types"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

function errorMessageFromBody(body: unknown): string {
  if (typeof body === "string") {
    return body
  }

  if (Array.isArray(body)) {
    return body.map(errorMessageFromBody).join(" ")
  }

  if (body && typeof body === "object") {
    return Object.entries(body)
      .map(([key, value]) => `${key}: ${errorMessageFromBody(value)}`)
      .join(" ")
  }

  return "La API no pudo procesar la solicitud."
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
    },
  })
  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(errorMessageFromBody(body))
  }

  return body as T
}

function post<TResponse, TPayload>(path: string, payload: TPayload): Promise<TResponse> {
  return request<TResponse>(path, {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function getClients(): Promise<Client[]> {
  return request<Client[]>("/api/clients/")
}

export function createClient(payload: CreateClientPayload): Promise<Client> {
  return post<Client, CreateClientPayload>("/api/clients/", payload)
}

export function getContracts(): Promise<Contract[]> {
  return request<Contract[]>("/api/contracts/")
}

export function createContract(payload: CreateContractPayload): Promise<Contract> {
  return post<Contract, CreateContractPayload>("/api/contracts/", payload)
}

export function getCollections(): Promise<Collection[]> {
  return request<Collection[]>("/api/collections/history/")
}

export function createCollection(payload: CreateCollectionPayload): Promise<Collection> {
  return post<Collection, CreateCollectionPayload>("/api/collections/", payload)
}

export function getBankMovements(): Promise<BankMovement[]> {
  return request<BankMovement[]>("/api/bank-movements/")
}

export function createBankMovement(payload: CreateBankMovementPayload): Promise<BankMovement> {
  return post<BankMovement, CreateBankMovementPayload>("/api/bank-movements/", payload)
}

export function reconcileBankMovement(
  payload: ReconciliationPayload,
): Promise<ReconciliationResponse> {
  return post<ReconciliationResponse, ReconciliationPayload>("/api/reconciliations/", payload)
}
