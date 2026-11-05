import time

import requests
from django.conf import settings
from django.urls import reverse

from mpesastk.services.results import parse_stk_callback
from .base import BaseProvider


class KcbBuniProvider(BaseProvider):
#KCB Buni (Lipa na KCB / M-Pesa Express via KCB's gateway).

    BASE_URL = getattr(
        settings, "KCB_BUNI_BASE_URL", "https://uat.buni.kcbgroup.com"
    )

    def _access_token(self, profile):
        consumer_key = profile.get_credential("consumer_key")
        consumer_secret = profile.get_credential("consumer_secret")

        response = requests.post(
            f"{self.BASE_URL}/token",
            params={"grant_type": "client_credentials"},
            auth=(consumer_key, consumer_secret),
            timeout=60,
        )
        response.raise_for_status()
        return response.json()["access_token"]

    def initiate_push(self, request, checkout_page, phone_number, amount):
        profile = checkout_page.profile
        access_token = self._access_token(profile)

        callback_url = request.build_absolute_uri(reverse("kcb-buni-callback"))

        # KCB wants a caller-generated unique invoice reference per push,
        # rather than assigning one itself the way Daraja does.
        invoice_number = f"{profile.short_code}-{int(time.time())}"

        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json",
        }
        payload = {
            "phoneNumber": phone_number,
            "amount": str(amount),
            "invoiceNumber": invoice_number,
            "sharedShortCode": True,
            "orgShortCode": profile.short_code,
            "orgPassKey": profile.get_credential("org_pass_key") or "",
            "callbackUrl": callback_url,
            "transactionDescription": checkout_page.description,
        }

        response = requests.post(
            f"{self.BASE_URL}/mm/api/request/1.0.0/stkpush",
            json=payload,
            headers=headers,
            timeout=30,
        )
        response.raise_for_status()
        data = response.json()["response"]

        return {
            "checkout_request_id": data["CheckoutRequestID"],
            "merchant_request_id": data["MerchantRequestID"],
            "customer_message": data.get(
                "CustomerMessage", "Check your phone to complete payment."
            ),
        }

    def parse_callback(self, payload):
        # Same stkCallback shape as Daraja: KCB Buni rides the same M-Pesa rails.
        return parse_stk_callback(payload)
