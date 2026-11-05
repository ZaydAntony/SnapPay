import logging
from decimal import Decimal, InvalidOperation

import requests
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet, ReadOnlyModelViewSet

from .models import CheckoutPage, Transaction
from .serializers import CheckoutSerializer, CustomerCheckoutSerializer, TransactionSerializer
from .services.callback import process_callback
from .services.reconcile import refresh_transaction, sweep_pending
from .services.results import PENDING_MESSAGE
from .services.stk import initiate_stk_push

logger = logging.getLogger(__name__)


class CheckoutViewSet(ModelViewSet):
    serializer_class = CheckoutSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CheckoutPage.objects.filter(profile__user=self.request.user)


def resolve_amount(page, data):
    """Work out what to charge, rejecting amounts the page doesn't allow."""
    if page.page_type == "fixed":
        return page.fixed_amount

    minimum = page.minimum_amount if page.page_type == "flexible" and page.minimum_amount else Decimal("1")
    raw = data.get("amount")

    if raw in (None, ""):
        if page.page_type == "flexible":
            return minimum
        raise ValidationError({"amount": ["Enter an amount."]})

    try:
        amount = Decimal(str(raw))
    except InvalidOperation:
        raise ValidationError({"amount": ["Enter a valid amount."]})

    if amount != amount.to_integral_value():
        raise ValidationError({"amount": ["Enter a whole amount in KES."]})
    if amount < minimum:
        raise ValidationError({"amount": [f"The minimum amount is KES {int(minimum):,}."]})
    return amount


class PublicCheckoutView(GenericAPIView):
    serializer_class = CustomerCheckoutSerializer
    authentication_classes = []
    permission_classes = []

    def get(self, request, public_id):
        page = get_object_or_404(CheckoutPage, public_id=public_id, active=True)

        if page.page_type == "fixed":
            amount = page.fixed_amount
        elif page.page_type == "flexible":
            amount = page.minimum_amount
        else:  # API checkout
            amount = None

        return Response({
            "business_name": page.profile.business_name,
            "title": page.title,
            "description": page.description,
            "page_type": page.page_type,
            "amount": amount,
        })

    def post(self, request, public_id):
        page = get_object_or_404(CheckoutPage, public_id=public_id, active=True)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone_number = serializer.validated_data["phone_number"]
        amount = resolve_amount(page, request.data)

        try:
            response = initiate_stk_push(
                request=request,
                checkout_page=page,
                phone_number=phone_number,
                amount=amount,
            )
        except (requests.RequestException, KeyError, ValueError):
            logger.exception("STK push failed for checkout page %s", page.pk)
            return Response(
                {
                    "detail": "We couldn't reach M-Pesa just now. You haven't been charged. "
                    "Please try again in a moment."
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        Transaction.objects.create(
            checkout_page=page,
            amount=amount,
            phone_number=phone_number,
            checkout_request_id=response["CheckoutRequestID"],
            merchant_request_id=response["MerchantRequestID"],
            status="pending",
        )

        return Response(
            {
                "message": response["CustomerMessage"],
                "checkout_request_id": response["CheckoutRequestID"],
            },
            status=status.HTTP_202_ACCEPTED,
        )


class PaymentStatusView(APIView):
    """What the customer's checkout page polls to learn how their payment went."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, public_id, checkout_request_id):
        tx = get_object_or_404(
            Transaction.objects.select_related("checkout_page__profile"),
            checkout_page__public_id=public_id,
            checkout_request_id=checkout_request_id,
        )
        tx = refresh_transaction(tx)

        return Response({
            "status": tx.status,
            "message": tx.status_message or (PENDING_MESSAGE if tx.status == "pending" else ""),
            "amount": tx.amount,
            "receipt_number": tx.receipt_number,
            "paid_at": tx.paid_at,
        })


class _CallbackView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    provider_name = None

    def post(self, request):
        # Always acknowledge. If we error here the provider just retries or gives
        # up, and the status lookup in services/reconcile.py settles it anyway.
        try:
            process_callback(request.data, provider_name=self.provider_name)
        except Exception:
            logger.exception("Callback processing failed (%s)", self.provider_name)
        return Response({"ResultCode": 0, "ResultDesc": "Accepted"})


class MpesaCallbackView(_CallbackView):
    provider_name = "daraja"


class KcbBuniCallbackView(_CallbackView):
    provider_name = "kcb_buni"


class TransactionView(ReadOnlyModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Transaction.objects
            .filter(checkout_page__profile__user=self.request.user)
            .select_related('checkout_page')
            .order_by('-created_at')
        )

    def list(self, request, *args, **kwargs):
        # Settle anything stuck on "pending" before the merchant sees it.
        sweep_pending(self.get_queryset())
        return super().list(request, *args, **kwargs)
