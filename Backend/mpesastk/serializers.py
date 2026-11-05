from rest_framework import serializers
from .models import CheckoutPage,Transaction
from profiles.models import PaymentProfile
from profiles.services.validators import normalize_phone_number

class CheckoutSerializer(serializers.ModelSerializer):
    profile = serializers.PrimaryKeyRelatedField(
        queryset=PaymentProfile.objects.none()
    )
    payment_url = serializers.SerializerMethodField()
    class Meta:
        model = CheckoutPage
        fields = ['id','profile', 'title', 'description', 'page_type', 'fixed_amount', 'minimum_amount', 'public_id','payment_url']

        extra_kwargs = {
            "public_id": {"read_only": True},
        }

    def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)

            request = self.context.get("request")

            if request:
                self.fields["profile"].queryset = PaymentProfile.objects.filter(
                    user=request.user,
                    active=True
                )

    def get_payment_url(self, obj):
        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(
                f"/api/v1/pay/{obj.public_id}/"
            )

        return f"/api/v1/pay/{obj.public_id}/"


class CustomerCheckoutSerializer(serializers.Serializer):
    phone_number= serializers.CharField(max_length=15)
    
    def validate_phone_number(self,phone_number):
        return normalize_phone_number(phone_number)

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields=['id','checkout_page','phone_number', 'amount', 'status', 'status_message', 'paid_at', 'receipt_number', 'created_at']

        extra_kwargs = {
            "checkout_page": {"read_only": True},
            "phone_number": {"read_only": True},
            "amount": {"read_only": True},
            "status": {"read_only": True},
            "status_message": {"read_only": True},
            "paid_at": {"read_only": True},
            "receipt_number": {"read_only": True},
            "created_at": {"read_only": True},



        }
