"use client"

import type { FormEvent } from "react"

import { normalizeDecimalInput } from "../format"
import type { Contract, CreateCollectionPayload, Currency } from "../types"
import { Button, EmptyText, Field, Form, Input, Panel, PanelTitle, Select } from "./ui"

type Props = {
  readonly contracts: Contract[]
  readonly disabled: boolean
  readonly onSubmit: (payload: CreateCollectionPayload) => Promise<void>
}

function currentMonthDate(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`
}

export default function CollectionForm({ contracts, disabled, onSubmit }: Props): JSX.Element {
  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const contract = Number(formData.get("contract"))
    const mes_cobro = String(formData.get("mes_cobro") ?? "")
    const monto_cobro = normalizeDecimalInput(String(formData.get("monto_cobro") ?? ""))
    const moneda = String(formData.get("moneda") ?? "CLP") as Currency

    if (!contract || !mes_cobro || !monto_cobro) {
      return
    }

    try {
      await onSubmit({ contract, mes_cobro, monto_cobro, moneda })
      form.reset()
    } catch {
      return
    }
  }

  return (
    <Panel>
      <PanelTitle>Cobro</PanelTitle>
      {contracts.length === 0 ? (
        <EmptyText>Crea un contrato para registrar cobros.</EmptyText>
      ) : (
        <Form onSubmit={handleSubmit}>
          <Field>
            Contrato
            <Select name="contract" disabled={disabled} required>
              {contracts.map((contract) => (
                <option key={contract.id} value={contract.id}>
                  #{contract.id} - {contract.client_name}
                </option>
              ))}
            </Select>
          </Field>
          <Field>
            Mes de cobro
            <Input
              name="mes_cobro"
              type="date"
              defaultValue={currentMonthDate()}
              disabled={disabled}
              required
            />
          </Field>
          <Field>
            Monto
            <Input
              name="monto_cobro"
              type="text"
              inputMode="decimal"
              placeholder="80.000 o 2,5"
              disabled={disabled}
              required
            />
          </Field>
          <Field>
            Moneda
            <Select name="moneda" disabled={disabled} required>
              <option value="CLP">CLP</option>
              <option value="UF">UF</option>
            </Select>
          </Field>
          <Button type="submit" disabled={disabled}>
            Crear cobro
          </Button>
        </Form>
      )}
    </Panel>
  )
}
