from django.urls import path

from tasks.views import (
    BankMovementListCreateView,
    ClientListCreateView,
    CollectionListCreateView,
    ContractListCreateView,
    ReconciliationCreateView,
)

urlpatterns = [
    path("clients/", ClientListCreateView.as_view(), name="client-list-create"),
    path("contracts/", ContractListCreateView.as_view(), name="contract-list-create"),
    path("collections/", CollectionListCreateView.as_view(), name="collection-list-create"),
    path("collections/history/", CollectionListCreateView.as_view(), name="collection-history"),
    path("bank-movements/", BankMovementListCreateView.as_view(), name="bank-movement-list-create"),
    path("reconciliations/", ReconciliationCreateView.as_view(), name="reconciliation-create"),
]
