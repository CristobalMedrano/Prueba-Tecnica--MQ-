"use client"

import type { FormEvent } from "react"

import type { Client, CreateContractPayload } from "../types"
import { Button, EmptyText, Field, Form, Panel, PanelTitle, Select } from "./ui"

type Props = {
  readonly clients: Client[]
  readonly disabled: boolean
  readonly onSubmit: (payload: CreateContractPayload) => Promise<void>
}

export default function ContractForm({
  clients,
  disabled,
  onSubmit,
}: Props): JSX.Element {
  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const client = Number(formData.get("client"))

    if (!client) {
      return
    }

    try {
      await onSubmit({ client })
      form.reset()
    } catch {
      return
    }
  }

  return (
    <Panel>
      <PanelTitle>Contrato</PanelTitle>
      {clients.length === 0 ? (
        <EmptyText>Crea un cliente para registrar contratos.</EmptyText>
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
          <Button type="submit" disabled={disabled}>
            Crear contrato
          </Button>
        </Form>
      )}
    </Panel>
  )
}
