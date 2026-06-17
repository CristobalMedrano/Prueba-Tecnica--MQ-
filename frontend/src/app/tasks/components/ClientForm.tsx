"use client"

import type { FormEvent } from "react"

import type { CreateClientPayload } from "../types"
import { Button, Field, Form, Input, Panel, PanelTitle } from "./ui"

type Props = {
  readonly disabled: boolean
  readonly onSubmit: (payload: CreateClientPayload) => Promise<void>
}

export default function ClientForm({ disabled, onSubmit }: Props): JSX.Element {
  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get("name") ?? "").trim()

    if (!name) {
      return
    }

    try {
      await onSubmit({ name })
      form.reset()
    } catch {
      return
    }
  }

  return (
    <Panel>
      <PanelTitle>Cliente</PanelTitle>
      <Form onSubmit={handleSubmit}>
        <Field>
          Nombre
          <Input name="name" placeholder="Cliente o empresa" disabled={disabled} required />
        </Field>
        <Button type="submit" disabled={disabled}>
          Crear cliente
        </Button>
      </Form>
    </Panel>
  )
}
