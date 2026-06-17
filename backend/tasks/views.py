from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from tasks.models import BankMovement, Client, Collection, Contract
from tasks.serializers import (
    BankMovementSerializer,
    ClientSerializer,
    CollectionSerializer,
    ContractSerializer,
    ReconciliationSerializer,
)


class ClientListCreateView(generics.ListCreateAPIView):
    queryset = Client.objects.order_by("id")
    serializer_class = ClientSerializer


class ContractListCreateView(generics.ListCreateAPIView):
    queryset = Contract.objects.select_related("client").order_by("id")
    serializer_class = ContractSerializer


class CollectionListCreateView(generics.ListCreateAPIView):
    queryset = (
        Collection.objects.select_related("contract__client")
        .prefetch_related("payments__bank_movement")
        .order_by("-mes_cobro", "id")
    )
    serializer_class = CollectionSerializer


class BankMovementListCreateView(generics.ListCreateAPIView):
    queryset = BankMovement.objects.select_related("client").order_by("-fecha", "id")
    serializer_class = BankMovementSerializer


class ReconciliationCreateView(APIView):
    def post(self, request, *args, **kwargs):  # noqa: ARG002
        serializer = ReconciliationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.save(), status=status.HTTP_201_CREATED)
