from datetime import date
from decimal import Decimal

import pytest
from rest_framework.test import APIClient

from tasks.models import BankMovement, Client, Collection, Contract, PaymentAllocation


@pytest.mark.django_db
def test_reconcile_partial_uf_collection() -> None:
    client = Client.objects.create(name="Cliente A")
    contract = Contract.objects.create(client=client)
    collection = Collection.objects.create(
        contract=contract,
        mes_cobro=date(2026, 4, 1),
        monto_cobro=Decimal("2"),
        moneda=Collection.Moneda.UF,
    )
    bank_movement = BankMovement.objects.create(
        client=client,
        fecha=date(2026, 4, 5),
        glosa="Transferencia arriendo",
        monto=Decimal("50000"),
    )

    response = APIClient().post(
        "/api/reconciliations/",
        {
            "bank_movement_id": bank_movement.id,
            "allocations": [
                {"collection_id": collection.id, "monto_asignado": "50000.00"},
            ],
        },
        format="json",
    )

    assert response.status_code == 201
    collection.refresh_from_db()
    client.refresh_from_db()
    assert collection.estado == "parcial"
    assert collection.monto_pagado == Decimal("1.25")
    assert collection.monto_pendiente == Decimal("0.75")
    assert client.saldo_a_favor == Decimal("0.00")


@pytest.mark.django_db
def test_reconcile_overpayment_adds_client_credit() -> None:
    client = Client.objects.create(name="Cliente A")
    contract = Contract.objects.create(client=client)
    collection = Collection.objects.create(
        contract=contract,
        mes_cobro=date(2026, 4, 1),
        monto_cobro=Decimal("80000"),
        moneda=Collection.Moneda.CLP,
    )
    bank_movement = BankMovement.objects.create(
        client=client,
        fecha=date(2026, 4, 5),
        glosa="Transferencia arriendo",
        monto=Decimal("100000"),
    )

    response = APIClient().post(
        "/api/reconciliations/",
        {
            "bank_movement_id": bank_movement.id,
            "allocations": [
                {"collection_id": collection.id, "monto_asignado": "100000.00"},
            ],
        },
        format="json",
    )

    assert response.status_code == 201
    collection.refresh_from_db()
    client.refresh_from_db()
    assert collection.estado == "pagado"
    assert client.saldo_a_favor == Decimal("20000.00")


@pytest.mark.django_db
def test_reconciliation_rejects_collections_from_another_client() -> None:
    collection_client = Client.objects.create(name="Cliente cobro")
    movement_client = Client.objects.create(name="Cliente pago")
    contract = Contract.objects.create(client=collection_client)
    collection = Collection.objects.create(
        contract=contract,
        mes_cobro=date(2026, 4, 1),
        monto_cobro=Decimal("80000"),
        moneda=Collection.Moneda.CLP,
    )
    bank_movement = BankMovement.objects.create(
        client=movement_client,
        fecha=date(2026, 4, 5),
        glosa="Transferencia arriendo",
        monto=Decimal("80000"),
    )

    response = APIClient().post(
        "/api/reconciliations/",
        {
            "bank_movement_id": bank_movement.id,
            "allocations": [
                {"collection_id": collection.id, "monto_asignado": "80000.00"},
            ],
        },
        format="json",
    )

    assert response.status_code == 400
    assert PaymentAllocation.objects.count() == 0
