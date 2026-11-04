from django.shortcuts import get_object_or_404
from rest_framework.viewsets import ModelViewSet, ReadOnlyModelViewSet
from rest_framework.generics import GenericAPIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from .services.callback import process_callback
from .serializers import CheckoutSerializer,CustomerCheckoutSerializer, TransactionSerializer
from .services.stk import initiate_stk_push
from .models import CheckoutPage,Transaction



class CheckoutViewSet(ModelViewSet):
    serializer_class = CheckoutSerializer
    permission_classes=[IsAuthenticated]

    def get_queryset(self):
        return CheckoutPage.objects.filter(profile__user=self.request.user)

class PublicCheckoutView(GenericAPIView):
    serializer_class = CustomerCheckoutSerializer
    authentication_classes = []
    permission_classes = []

    def get(self, request, public_id):
        page = get_object_or_404(
            CheckoutPage,
            public_id=public_id,
            active=True
        )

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
        page = get_object_or_404(
            CheckoutPage,
            public_id=public_id,
            active=True
        )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        phone_number = serializer.validated_data["phone_number"]

        if page.page_type == "fixed":
            amount = page.fixed_amount
        elif page.page_type == "flexible":
            amount = page.minimum_amount
        else:
            amount = request.data.get("amount")

        response = initiate_stk_push(
            request=request,
            checkout_page=page,
            phone_number=phone_number,
            amount=amount,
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

class MpesaCallbackView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):

        process_callback(request.data, provider_name="daraja")

        return Response({
            "ResultCode": 0,
            "ResultDesc": "Accepted"
        })

class KcbBuniCallbackView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):

        process_callback(request.data, provider_name="kcb_buni")

        return Response({
            "ResultCode": 0,
            "ResultDesc": "Accepted"
        })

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