"use client"

import type { Client } from "../types"
import { Field, Select } from "./ui"

type Props = {
  readonly clients: Client[]
  readonly selectedClientId: string
  readonly disabled: boolean
  readonly onChange: (clientId: string) => void
}

export default function ClientSelector({
  clients,
  selectedClientId,
  disabled,
  onChange,
}: Props): JSX.Element {
  return (
    <Field>
      Cliente activo
      <Select
        value={selectedClientId}
        onChange={(event) => onChange(event.target.value)}
        disabled={clients.length === 0 || disabled}
      >
        {clients.length === 0 ? (
          <option value="">Sin clientes</option>
        ) : (
          clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))
        )}
      </Select>
    </Field>
  )
}
