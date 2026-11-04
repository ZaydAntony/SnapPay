from rest_framework import serializers
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer
from djoser.serializers import UserSerializer as BaseUserSerializer
from .models import PaymentProfile
from profiles.services.encryption import EncryptionService
from profiles.services.validators import normalize_phone_number

class UserCreateSerializer(BaseUserCreateSerializer):
    class Meta(BaseUserCreateSerializer.Meta):
        fields = ['id', 'username', 'email', 'first_name', 'last_name',  'password']

class UserSerializer(BaseUserSerializer):
    class Meta(BaseUserSerializer.Meta):
        fields = ['id', 'username', 'email', 'first_name', 'last_name']

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model =PaymentProfile
        fields = ['id','business_name','provider', 'short_code','short_code_type', 'phone_number', 'credentials']

        extra_kwargs = {
            "credentials": {"write_only": True},
            "short_code": {"write_only": True},
        }

    def validate_phone_number(self, value):
        return normalize_phone_number(value)

    def validate_short_code(self, value):
        if not value.isdigit():
            raise serializers.ValidationError(
                "Short code must contain only numbers."
            )
        return value
 
    def validate(self, attrs):
        short_code_type = attrs.get(
            "short_code_type",
            getattr(self.instance, "short_code_type", None),
        )
        short_code = attrs.get(
            "short_code",
            getattr(self.instance, "short_code", None),
        )
 
        if short_code_type == "till" and short_code and len(short_code) != 6:
            raise serializers.ValidationError(
                {"short_code": "Till numbers must have 6 digits."}
            )
 
        provider = attrs.get(
            "provider",
            getattr(self.instance, "provider", "daraja"),
        )
        credentials = attrs.get("credentials")
 
        if credentials is not None:
            required = PaymentProfile.PROVIDER_REQUIRED_CREDENTIALS.get(provider, [])
            missing = [key for key in required if not credentials.get(key)]
            if missing:
                raise serializers.ValidationError(
                    {
                        "credentials": (
                            f"Missing required credentials for {provider}: "
                            f"{', '.join(missing)}"
                        )
                    }
                )
        elif self.instance is None:
            raise serializers.ValidationError(
                {"credentials": "This field is required."}
            )
 
        return attrs
 
    def create(self, validated_data):
        validated_data["credentials"] = EncryptionService.encrypt_dict(
            validated_data.get("credentials", {})
        )
        return super().create(validated_data)
 
    def update(self, instance, validated_data):
        if "credentials" in validated_data:
            validated_data["credentials"] = EncryptionService.encrypt_dict(
                validated_data["credentials"]
            )
        return super().update(instance, validated_data)
