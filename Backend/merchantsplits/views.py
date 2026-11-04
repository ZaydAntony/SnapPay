from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import MerchantWallet, SplitEntry

class WalletDetailView(APIView):
    def get(self, request, profile_id):
        wallet, _ = MerchantWallet.objects.get_or_create(profile_id=profile_id)
        return Response({
            "balance": wallet.balance,
            "entries": [
                {
                    "gross_amount": e.gross_amount,
                    "platform_fee": e.platform_fee,
                    "merchant_amount": e.merchant_amount,
                    "created_at": e.created_at,
                }
                for e in wallet.entries.order_by("-created_at")[:20]
            ],
        })


class WithdrawView(APIView):
    def post(self, request, profile_id):
        wallet = MerchantWallet.objects.get(profile_id=profile_id)
        if wallet.balance <= 0:
            return Response({"detail": "No balance to withdraw"}, status=status.HTTP_400_BAD_REQUEST)

        # For the demo: mark as withdrawn immediately (mock).
        # Real version: trigger B2C call here, zero balance only on success callback.
        amount = wallet.balance
        wallet.balance = 0
        wallet.save(update_fields=["balance"])

        return Response({"detail": "Withdrawal initiated", "amount": amount})

class WalletTableView(APIView):
    def get(self, request):
        entries = (
            SplitEntry.objects
            .filter(transaction__checkout_page__profile__user=request.user)
            .select_related("transaction__checkout_page__profile", "transaction__checkout_page")
            .order_by("-created_at")
        )
        return Response([
            {
                "created_at": e.created_at,
                "payment_profile": e.transaction.checkout_page.profile.business_name,
                "checkout_page": e.transaction.checkout_page.title,
                "platform_cut": e.platform_fee,
                "organizer_share": e.merchant_amount,
            }
            for e in entries
        ])