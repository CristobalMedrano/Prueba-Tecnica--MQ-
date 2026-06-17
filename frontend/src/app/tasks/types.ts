export type Currency = "CLP" | "UF"

export type CollectionStatus = "pendiente" | "parcial" | "pagado"

export type Client = {
  id: number
  name: string
  saldo_a_favor: string
}

export type Contract = {
  id: number
  client: number
  client_name: string
}

export type PaymentAllocation = {
  id: number
  bank_movement: number
  bank_movement_fecha: string
  bank_movement_glosa: string
  collection: number
  monto_asignado: string
}

export type Collection = {
  id: number
  client: number
  contract: number
  mes_cobro: string
  monto_cobro: string
  moneda: Currency
  monto_cobro_clp: string
  monto_pagado_clp: string
  monto_pendiente_clp: string
  monto_pagado: string
  monto_pendiente: string
  estado: CollectionStatus
  pagos: PaymentAllocation[]
}

export type BankMovement = {
  id: number
  client: number
  client_name: string
  fecha: string
  glosa: string
  monto: string
  monto_asignado: string
  monto_disponible: string
}

export type CreateClientPayload = {
  name: string
}

export type CreateContractPayload = {
  client: number
}

export type CreateCollectionPayload = {
  contract: number
  mes_cobro: string
  monto_cobro: string
  moneda: Currency
}

export type CreateBankMovementPayload = {
  client: number
  fecha: string
  glosa: string
  monto: string
}

export type ReconciliationAllocation = {
  collection_id: number
  monto_asignado: string
}

export type ReconciliationPayload = {
  bank_movement_id: number
  allocations: ReconciliationAllocation[]
}

export type ReconciliationResponse = {
  bank_movement: BankMovement
  allocations: PaymentAllocation[]
  credit_added: string
  client: Client
}
