import base64
from datetime import datetime
import requests
from django.conf import settings
from django.urls import reverse
from requests.auth import HTTPBasicAuth

from .base import BaseProvider


class DarajaProvider(BaseProvider):
    #Safaricom Daraja (M-Pesa Express / STK Push).

    def _access_token(self, profile): # Token generation
        consumer_key = profile.get_credential("consumer_key")
        consumer_secret = profile.get_credential("consumer_secret")

        response = requests.get(
            settings.ACCESS_TOKEN_URL,
            headers={"content-type": "application/json; charset=utf8"},
            auth=HTTPBasicAuth(consumer_key, consumer_secret),
            timeout=60,
        )
        response.raise_for_status()
        return response.json()["access_token"]

    def initiate_push(self, request, checkout_page, phone_number, amount): # Initiate stk push
        profile = checkout_page.profile
        access_token = self._access_token(profile)

        shortcode = profile.short_code
        passkey = profile.get_credential("passkey")
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        password = base64.b64encode(
            f"{shortcode}{passkey}{timestamp}".encode()
        ).decode()

        callback_url = request.build_absolute_uri(reverse("mpesa-callback"))

        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json",
        }
        payload = {
            "BusinessShortCode": shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": int(amount),
            "PartyA": phone_number,
            "PartyB": shortcode,
            "PhoneNumber": phone_number,
            "CallBackURL": callback_url,
            "AccountReference": checkout_page.title,
            "TransactionDesc": checkout_page.description,
        }

        response = requests.post(
            settings.STK_PUSH_URL, json=payload, headers=headers, timeout=30
        )
        response.raise_for_status()
        data = response.json()

        return {
            "checkout_request_id": data["CheckoutRequestID"],
            "merchant_request_id": data["MerchantRequestID"],
            "customer_message": data.get(
                "CustomerMessage", "Check your phone to complete payment."
            ),
        }

    def parse_callback(self, payload):
        callback = payload["Body"]["stkCallback"]
        checkout_request_id = callback["CheckoutRequestID"]

        if callback["ResultCode"] == 0:
            metadata = {
                item["Name"]: item.get("Value")
                for item in callback["CallbackMetadata"]["Item"]
            }
            return {
                "checkout_request_id": checkout_request_id,
                "status": "completed",
                "receipt_number": metadata.get("MpesaReceiptNumber"),
                "amount": metadata.get("Amount"),
                "phone_number": metadata.get("PhoneNumber"),
            }

        return {
            "checkout_request_id": checkout_request_id,
            "status": "failed",
            "receipt_number": None,
            "amount": None,
            "phone_number": None,
        }