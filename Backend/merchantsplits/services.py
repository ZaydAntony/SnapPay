from decimal import Decimal, ROUND_HALF_UP
from django.conf import settings
from .models import MerchantWallet, SplitEntry

def apply_split(transaction):
    profile = transaction.checkout_page.profile  # references CheckoutPage model
    wallet, _ = MerchantWallet.objects.get_or_create(profile=profile)
    gross = transaction.amount
    fee_pct = settings.PLATFORM_FEE_PERCENT
    platform_fee = (gross * fee_pct / Decimal("100")).quantize(Decimal("0.01"), ROUND_HALF_UP)
    merchant_amount = gross - platform_fee

    SplitEntry.objects.create(
        transaction=transaction,
        wallet=wallet,
        gross_amount=gross,
        platform_fee=platform_fee,
        merchant_amount=merchant_amount,
    )
    wallet.balance += merchant_amount
    wallet.save(update_fields=["balance"])