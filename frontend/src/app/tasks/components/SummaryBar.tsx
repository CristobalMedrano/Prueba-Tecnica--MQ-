"use client"

import styled from "styled-components"

import { formatClp } from "../format"
import type { Client } from "../types"

type Props = {
  readonly client: Client | undefined
  readonly pendingCount: number
  readonly availableMovementsCount: number
  readonly pendingAmountClp: number
}

const Summary = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
`

const Stat = styled.div`
  min-height: 5.25rem;
  border-radius: 12px;
  padding: 1rem;
  background: var(--color-panel);
  box-shadow: var(--shadow-card);
`

const Label = styled.span`
  display: block;
  color: var(--color-muted);
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
`

const Value = styled.strong`
  display: block;
  margin-top: 0.35rem;
  color: var(--color-text);
  font-size: 1.25rem;
  line-height: 1.2;
`

export default function SummaryBar({
  client,
  pendingCount,
  availableMovementsCount,
  pendingAmountClp,
}: Props): JSX.Element {
  return (
    <Summary>
      <Stat>
        <Label>Cliente</Label>
        <Value>{client?.name ?? "Sin cliente"}</Value>
      </Stat>
      <Stat>
        <Label>Saldo a favor</Label>
        <Value>{formatClp(client?.saldo_a_favor ?? 0)}</Value>
      </Stat>
      <Stat>
        <Label>Cobros pendientes</Label>
        <Value>{pendingCount}</Value>
      </Stat>
      <Stat>
        <Label>Pagos disponibles</Label>
        <Value>{availableMovementsCount}</Value>
      </Stat>
      <Stat>
        <Label>Monto pendiente</Label>
        <Value>{formatClp(pendingAmountClp)}</Value>
      </Stat>
    </Summary>
  )
}
