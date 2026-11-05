from django.urls import path, include
from rest_framework.routers import SimpleRouter
from profiles.views import ProfileViewSet
from .views import (
    CheckoutViewSet,
    KcbBuniCallbackView,
    MpesaCallbackView,
    PaymentStatusView,
    PublicCheckoutView,
    TransactionView,
)

router = SimpleRouter()
router.register('profile', ProfileViewSet, basename='profile')
router.register('checkout', CheckoutViewSet, basename='checkout')
router.register('transactions', TransactionView, basename='transactions')


urlpatterns =[
    path('', include(router.urls)),
    path('pay/<uuid:public_id>/', PublicCheckoutView.as_view(), name="public-checkout"),
    path(
        'pay/<uuid:public_id>/status/<str:checkout_request_id>/',
        PaymentStatusView.as_view(),
        name="payment-status",
    ),
    path(
        "webhooks/mpesa/",
        MpesaCallbackView.as_view(),
        name="mpesa-callback",
    ),
    path(
        "webhooks/kcb-buni/",
        KcbBuniCallbackView.as_view(),
        name="kcb-buni-callback",
    ),
]