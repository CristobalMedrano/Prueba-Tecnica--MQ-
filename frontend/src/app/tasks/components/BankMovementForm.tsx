"use client"

import type { FormEvent } from "react"

import { normalizeDecimalInput } from "../format"
import type { Client, CreateBankMovementPayload } from "../types"
import { Button, EmptyText, Field, Form, Input, Panel, PanelTitle, Select } from "./ui"

type Props = {
  readonly clients: Client[]
  readonly disabled: boolean
  readonly onSubmit: (payload: CreateBankMovementPayload) => Promise<void>
}

function today(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`
}

export default function BankMovementForm({
  clients,
  disabled,
  onSubmit,
}: Props): JSX.Element {
  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const client = Number(formData.get("client"))
    const fecha = String(formData.get("fecha") ?? "")
    const glosa = String(formData.get("glosa") ?? "").trim()
    const monto = normalizeDecimalInput(String(formData.get("monto") ?? ""))

    if (!client || !fecha || !glosa || !monto) {
      return
    }

    try {
      await onSubmit({ client, fecha, glosa, monto })
      form.reset()
    } catch {
      return
    }
  }

  return (
    <Panel>
      <PanelTitle>Movimiento bancario</PanelTitle>
      {clients.length === 0 ? (
        <EmptyText>Crea un cliente para registrar pagos.</EmptyText>
      ) : (
        <Form onSubmit={handleSubmit}>
          <Field>
            Cliente
            <Select name="client" disabled={disabled} required>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field>
            Fecha
            <Input name="fecha" type="date" defaultValue={today()} disabled={disabled} required />
          </Field>
          <Field>
            Glosa
            <Input name="glosa" placeholder="Transferencia arriendo" disabled={disabled} required />
          </Field>
          <Field>
            Monto CLP
            <Input
              name="monto"
              type="text"
              inputMode="decimal"
              placeholder="100.000"
              disabled={disabled}
              required
            />
          </Field>
          <Button type="submit" disabled={disabled}>
            Crear movimiento
          </Button>
        </Form>
      )}
    </Panel>
  )
}
