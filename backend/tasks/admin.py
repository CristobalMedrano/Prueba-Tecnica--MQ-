from django.contrib import admin

from tasks.models import BankMovement, Client, Collection, Contract, PaymentAllocation


admin.site.register(Client)
admin.site.register(Contract)
admin.site.register(Collection)
admin.site.register(BankMovement)
admin.site.register(PaymentAllocation)
