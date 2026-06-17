"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import styled from "styled-components"

import { formatClp, formatMoney, normalizeDecimalInput } from "../format"
import type { BankMovement, Collection, ReconciliationPayload } from "../types"
import { Button, EmptyText, Field, Form, Input, Panel, PanelTitle, Select } from "./ui"

type Props = {
  readonly bankMovements: BankMovement[]
  readonly collections: Collection[]
  readonly disabled: boolean
  readonly onSubmit: (payload: ReconciliationPayload) => Promise<void>
}

const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  color: var(--color-muted);
  font-size: 0.875rem;
`

const AllocationList = styled.div`
  display: grid;
  gap: 0.625rem;
`

const AllocationRow = styled.label`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(8rem, 11rem);
  gap: 0.75rem;
  align-items: center;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0.75rem;

  @media (max-width: 620px) {
    grid-template-columns: 1fr;
  }
`

const CollectionText = styled.span`
  display: grid;
  gap: 0.2rem;
`

const Strong = styled.span`
  font-weight: 800;
`

const Small = styled.span`
  color: var(--color-muted);
  font-size: 0.8125rem;
`

export default function ReconciliationForm({
  bankMovements,
  collections,
  disabled,
  onSubmit,
}: Props): JSX.Element {
  const [selectedMovementId, setSelectedMovementId] = useState("")
  const [amounts, setAmounts] = useState<Record<number, string>>({})

  useEffect(() => {
    if (bankMovements.length === 0) {
      setSelectedMovementId("")
      return
    }

    if (!bankMovements.some((movement) => String(movement.id) === selectedMovementId)) {
      setSelectedMovementId(String(bankMovements[0].id))
    }
  }, [bankMovements, selectedMovementId])

  const selectedMovement = bankMovements.find(
    (movement) => String(movement.id) === selectedMovementId,
  )
  const assignedTotal = Object.values(amounts).reduce(
    (total, amount) => total + Number(normalizeDecimalInput(amount) || 0),
    0,
  )
  const availableAmount = Number(selectedMovement?.monto_disponible ?? 0)
  const canSubmit = !disabled && Boolean(selectedMovement) && assignedTotal > 0 && assignedTotal <= availableAmount

  function handleAmountChange(collectionId: number, event: ChangeEvent<HTMLInputElement>): void {
    setAmounts((current) => ({
      ...current,
      [collectionId]: event.target.value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()

    if (!selectedMovement) {
      return
    }

    const allocations = Object.entries(amounts)
      .map(([collectionId, monto_asignado]) => ({
        collection_id: Number(collectionId),
        monto_asignado: normalizeDecimalInput(monto_asignado),
      }))
      .filter((allocation) => Number(allocation.monto_asignado) > 0)

    if (allocations.length === 0) {
      return
    }

    try {
      await onSubmit({
        bank_movement_id: selectedMovement.id,
        allocations,
      })
      setAmounts({})
    } catch {
      return
    }
  }

  return (
    <Panel>
      <PanelTitle>Conciliación</PanelTitle>
      {bankMovements.length === 0 || collections.length === 0 ? (
        <EmptyText>Necesitas un movimiento disponible y al menos un cobro pendiente.</EmptyText>
      ) : (
        <Form onSubmit={handleSubmit}>
          <Field>
            Movimiento
            <Select
              value={selectedMovementId}
              onChange={(event) => setSelectedMovementId(event.target.value)}
              disabled={disabled}
              required
            >
              {bankMovements.map((movement) => (
                <option key={movement.id} value={movement.id}>
                  #{movement.id} - {movement.fecha} - {formatClp(movement.monto_disponible)}
                </option>
              ))}
            </Select>
          </Field>

          <Meta>
            <span>Disponible: {formatClp(availableAmount)}</span>
            <span>Asignado: {formatClp(assignedTotal)}</span>
            {assignedTotal > availableAmount && <span>El asignado supera el disponible.</span>}
          </Meta>

          <AllocationList>
            {collections.map((collection) => (
              <AllocationRow key={collection.id}>
                <CollectionText>
                  <Strong>
                    Cobro #{collection.id} - contrato #{collection.contract}
                  </Strong>
                  <Small>
                    Pendiente: {formatClp(collection.monto_pendiente_clp)} /{" "}
                    {formatMoney(collection.monto_pendiente, collection.moneda)}
                  </Small>
                </CollectionText>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="Monto CLP"
                  value={amounts[collection.id] ?? ""}
                  onChange={(event) => handleAmountChange(collection.id, event)}
                  disabled={disabled}
                />
              </AllocationRow>
            ))}
          </AllocationList>

          <Button type="submit" disabled={!canSubmit}>
            Conciliar
          </Button>
        </Form>
      )}
    </Panel>
  )
}
