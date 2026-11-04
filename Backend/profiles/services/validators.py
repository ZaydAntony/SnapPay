# common/validators.py

from rest_framework import serializers

VALID_PREFIXES = (
    "25470", "25471", "25472", "25473", "25474",
    "25475", "25476", "25477", "25478", "25479",
    "25410", "25411",
) # valid kenyan starting phone number chars

def normalize_phone_number(phone_number: str) -> str:
    phone_number = phone_number.strip()

    if phone_number.startswith("07"):
        phone_number = "254" + phone_number[1:]

    elif phone_number.startswith("+254"):
        phone_number = phone_number[1:]

    if not phone_number.isdigit():
        raise serializers.ValidationError(
            "Phone number must contain only digits."
        )

    if len(phone_number) != 12:
        raise serializers.ValidationError(
            "Invalid phone number."
        )

    if not phone_number.startswith(VALID_PREFIXES):
        raise serializers.ValidationError(
            "Enter a valid Kenyan mobile number."
        )

    return phone_number