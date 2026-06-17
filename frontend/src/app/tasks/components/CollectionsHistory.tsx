"use client"

import styled from "styled-components"

import { formatClp, formatMoney } from "../format"
import type { Collection, CollectionStatus } from "../types"
import { EmptyText, Panel, PanelTitle } from "./ui"

type Props = {
  readonly collections: Collection[]
}

const List = styled.div`
  display: grid;
  gap: 0.75rem;
`

const Row = styled.article`
  display: grid;
  grid-template-columns: minmax(10rem, 1fr) minmax(8rem, 0.8fr) minmax(8rem, 0.8fr) auto;
  gap: 0.75rem;
  align-items: start;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 0.875rem;

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`

const Cell = styled.div`
  display: grid;
  gap: 0.25rem;
`

const Label = styled.span`
  color: var(--color-muted);
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
`

const Value = styled.span`
  color: var(--color-text);
  font-weight: 800;
`

const Status = styled.span<{ readonly $status: CollectionStatus }>`
  justify-self: start;
  border-radius: 999px;
  padding: 0.3rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 900;
  color: ${({ $status }) => ($status === "pagado" ? "#145044" : $status === "parcial" ? "#6a4a00" : "#7a2638")};
  background: ${({ $status }) =>
    $status === "pagado" ? "#dff3ed" : $status === "parcial" ? "#fff0c2" : "#ffe2e8"};
`

const PaymentList = styled.ul`
  grid-column: 1 / -1;
  margin: 0.25rem 0 0;
  padding-left: 1rem;
  color: var(--color-muted);
  font-size: 0.875rem;
  line-height: 1.5;
`

export default function CollectionsHistory({ collections }: Props): JSX.Element {
  return (
    <Panel>
      <PanelTitle>Histórico de cobros</PanelTitle>
      {collections.length === 0 ? (
        <EmptyText>No hay cobros para el cliente seleccionado.</EmptyText>
      ) : (
        <List>
          {collections.map((collection) => (
            <Row key={collection.id}>
              <Cell>
                <Label>Cobro</Label>
                <Value>
                  #{collection.id} / contrato #{collection.contract}
                </Value>
                <span>{collection.mes_cobro}</span>
              </Cell>
              <Cell>
                <Label>Cobrado</Label>
                <Value>{formatMoney(collection.monto_cobro, collection.moneda)}</Value>
                <span>{formatClp(collection.monto_cobro_clp)}</span>
              </Cell>
              <Cell>
                <Label>Pendiente</Label>
                <Value>{formatMoney(collection.monto_pendiente, collection.moneda)}</Value>
                <span>{formatClp(collection.monto_pendiente_clp)}</span>
              </Cell>
              <Status $status={collection.estado}>{collection.estado}</Status>

              {collection.pagos.length > 0 && (
                <PaymentList>
                  {collection.pagos.map((payment) => (
                    <li key={payment.id}>
                      Movimiento #{payment.bank_movement} ({payment.bank_movement_fecha}):{" "}
                      {formatClp(payment.monto_asignado)} - {payment.bank_movement_glosa}
                    </li>
                  ))}
                </PaymentList>
              )}
            </Row>
          ))}
        </List>
      )}
    </Panel>
  )
}
