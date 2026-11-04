from decimal import Decimal
from django.conf import settings
from django.db import models
import profiles
import payflow

class MerchantWallet(models.Model):
    profile = models.OneToOneField(
        "profiles.PaymentProfile", on_delete=models.CASCADE, related_name="wallet"
    )
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.profile} wallet: {self.balance}"


class SplitEntry(models.Model):
    transaction = models.OneToOneField(
        "mpesastk.Transaction", on_delete=models.CASCADE, related_name="split"
    )
    wallet = models.ForeignKey(MerchantWallet, on_delete=models.CASCADE, related_name="entries")
    gross_amount = models.DecimalField(max_digits=12, decimal_places=2)
    platform_fee = models.DecimalField(max_digits=12, decimal_places=2)
    merchant_amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)