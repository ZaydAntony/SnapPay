from django.urls import path
from .views import WalletDetailView, WithdrawView, WalletTableView

urlpatterns = [
    path("wallet/<int:profile_id>/", WalletDetailView.as_view(), name="wallet-detail"),
    path("wallet/<int:profile_id>/withdraw/", WithdrawView.as_view(), name="wallet-withdraw"),
    path("wallet/table/", WalletTableView.as_view(), name="wallet-table"),
]