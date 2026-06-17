from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from tasks.models import BankMovement, Client, Collection, Contract, PaymentAllocation


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = ["id", "name", "saldo_a_favor"]


class ContractSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = Contract
        fields = ["id", "client", "client_name"]


class PaymentAllocationSerializer(serializers.ModelSerializer):
    bank_movement_fecha = serializers.DateField(source="bank_movement.fecha", read_only=True)
    bank_movement_glosa = serializers.CharField(source="bank_movement.glosa", read_only=True)

    class Meta:
        model = PaymentAllocation
        fields = [
            "id",
            "bank_movement",
            "bank_movement_fecha",
            "bank_movement_glosa",
            "collection",
            "monto_asignado",
        ]


class CollectionSerializer(serializers.ModelSerializer):
    client = serializers.IntegerField(source="contract.client_id", read_only=True)
    monto_cobro_clp = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    monto_pagado_clp = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    monto_pendiente_clp = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    monto_pagado = serializers.DecimalField(max_digits=14, decimal_places=4, read_only=True)
    monto_pendiente = serializers.DecimalField(max_digits=14, decimal_places=4, read_only=True)
    estado = serializers.CharField(read_only=True)
    pagos = PaymentAllocationSerializer(source="payments", many=True, read_only=True)

    class Meta:
        model = Collection
        fields = [
            "id",
            "client",
            "contract",
            "mes_cobro",
            "monto_cobro",
            "moneda",
            "monto_cobro_clp",
            "monto_pagado_clp",
            "monto_pendiente_clp",
            "monto_pagado",
            "monto_pendiente",
            "estado",
            "pagos",
        ]


class BankMovementSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    monto_asignado = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    monto_disponible = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = BankMovement
        fields = [
            "id",
            "client",
            "client_name",
            "fecha",
            "glosa",
            "monto",
            "monto_asignado",
            "monto_disponible",
        ]


class AllocationInputSerializer(serializers.Serializer):
    collection_id = serializers.IntegerField()
    monto_asignado = serializers.DecimalField(
        max_digits=14,
        decimal_places=2,
        min_value=Decimal("0.01"),
    )


class ReconciliationSerializer(serializers.Serializer):
    bank_movement_id = serializers.IntegerField()
    allocations = AllocationInputSerializer(many=True)

    def validate(self, attrs: dict) -> dict:
        bank_movement_id = attrs["bank_movement_id"]
        collection_ids = [item["collection_id"] for item in attrs["allocations"]]

        if not collection_ids:
            raise serializers.ValidationError({"allocations": "Debe asignar al menos un cobro."})

        if len(collection_ids) != len(set(collection_ids)):
            raise serializers.ValidationError({"allocations": "No repita cobros en la misma conciliacion."})

        try:
            bank_movement = BankMovement.objects.select_related("client").get(id=bank_movement_id)
        except BankMovement.DoesNotExist as exc:
            raise serializers.ValidationError({"bank_movement_id": "Movimiento bancario no existe."}) from exc

        collections = {
            collection.id: collection
            for collection in Collection.objects.select_related("contract__client").filter(id__in=collection_ids)
        }
        missing_ids = set(collection_ids) - set(collections)
        if missing_ids:
            raise serializers.ValidationError({"allocations": f"Cobros no existen: {sorted(missing_ids)}."})

        if any(collection.contract.client_id != bank_movement.client_id for collection in collections.values()):
            raise serializers.ValidationError("El pago y los cobros deben pertenecer al mismo cliente.")

        total = sum(item["monto_asignado"] for item in attrs["allocations"])
        if total > bank_movement.monto_disponible:
            raise serializers.ValidationError("El monto asignado supera el saldo disponible del movimiento.")

        attrs["bank_movement"] = bank_movement
        attrs["collections"] = collections
        return attrs

    @transaction.atomic
    def create(self, validated_data: dict) -> dict:
        bank_movement = validated_data["bank_movement"]
        collections = validated_data["collections"]
        credit_added = Decimal("0.00")
        created = []

        for item in validated_data["allocations"]:
            collection = collections[item["collection_id"]]
            amount = item["monto_asignado"]
            credit_added += max(amount - collection.monto_pendiente_clp, Decimal("0.00"))
            created.append(
                PaymentAllocation.objects.create(
                    bank_movement=bank_movement,
                    collection=collection,
                    monto_asignado=amount,
                ),
            )

        if credit_added:
            client = bank_movement.client
            client.saldo_a_favor += credit_added
            client.save(update_fields=["saldo_a_favor"])

        bank_movement.refresh_from_db()
        bank_movement.client.refresh_from_db()
        return {
            "bank_movement": BankMovementSerializer(bank_movement).data,
            "allocations": PaymentAllocationSerializer(created, many=True).data,
            "credit_added": credit_added,
            "client": ClientSerializer(bank_movement.client).data,
        }
