from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Sum


UF_TO_CLP = Decimal("40000")


class Client(models.Model):
    name = models.CharField(max_length=120)
    saldo_a_favor = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    def __str__(self) -> str:
        return self.name


class Contract(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="contracts")

    def __str__(self) -> str:
        return f"Contract {self.id} - {self.client.name}"


class Collection(models.Model):
    class Moneda(models.TextChoices):
        CLP = "CLP", "CLP"
        UF = "UF", "UF"

    contract = models.ForeignKey(Contract, on_delete=models.CASCADE, related_name="collections")
    mes_cobro = models.DateField()
    monto_cobro = models.DecimalField(
        max_digits=14,
        decimal_places=4,
        validators=[MinValueValidator(Decimal("0.0001"))],
    )
    moneda = models.CharField(max_length=3, choices=Moneda.choices)

    @property
    def monto_cobro_clp(self) -> Decimal:
        if self.moneda == self.Moneda.UF:
            return self.monto_cobro * UF_TO_CLP
        return self.monto_cobro

    @property
    def monto_pagado_clp(self) -> Decimal:
        total = self.payments.aggregate(total=Sum("monto_asignado"))["total"]
        return total or Decimal("0.00")

    @property
    def monto_pendiente_clp(self) -> Decimal:
        return max(self.monto_cobro_clp - self.monto_pagado_clp, Decimal("0.00"))

    @property
    def monto_pagado(self) -> Decimal:
        if self.moneda == self.Moneda.UF:
            return self.monto_pagado_clp / UF_TO_CLP
        return self.monto_pagado_clp

    @property
    def monto_pendiente(self) -> Decimal:
        if self.moneda == self.Moneda.UF:
            return self.monto_pendiente_clp / UF_TO_CLP
        return self.monto_pendiente_clp

    @property
    def estado(self) -> str:
        paid = self.monto_pagado_clp
        if paid <= 0:
            return "pendiente"
        if paid >= self.monto_cobro_clp:
            return "pagado"
        return "parcial"

    def __str__(self) -> str:
        return f"{self.contract_id} - {self.mes_cobro} - {self.monto_cobro} {self.moneda}"


class BankMovement(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="bank_movements")
    fecha = models.DateField()
    glosa = models.CharField(max_length=255)
    monto = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )

    @property
    def monto_asignado(self) -> Decimal:
        total = self.allocations.aggregate(total=Sum("monto_asignado"))["total"]
        return total or Decimal("0.00")

    @property
    def monto_disponible(self) -> Decimal:
        return max(self.monto - self.monto_asignado, Decimal("0.00"))

    def __str__(self) -> str:
        return f"{self.fecha} - {self.client.name} - {self.monto} CLP"


class PaymentAllocation(models.Model):
    bank_movement = models.ForeignKey(
        BankMovement,
        on_delete=models.CASCADE,
        related_name="allocations",
    )
    collection = models.ForeignKey(
        Collection,
        on_delete=models.CASCADE,
        related_name="payments",
    )
    monto_asignado = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )

    def __str__(self) -> str:
        return f"{self.bank_movement_id} -> {self.collection_id}: {self.monto_asignado} CLP"
