import base64
from datetime import datetime
import requests
from django.conf import settings
from django.urls import reverse
from requests.auth import HTTPBasicAuth

from mpesastk.services.results import interpret_result, parse_stk_callback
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
        return parse_stk_callback(payload)

    def query_status(self, profile, checkout_request_id):
        # STK Push Query: lets us resolve a payment even when the callback never arrives.
        if not settings.STK_QUERY_URL:
            return None

        access_token = self._access_token(profile)
        shortcode = profile.short_code
        passkey = profile.get_credential("passkey")
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        password = base64.b64encode(
            f"{shortcode}{passkey}{timestamp}".encode()
        ).decode()

        response = requests.post(
            settings.STK_QUERY_URL,
            json={
                "BusinessShortCode": shortcode,
                "Password": password,
                "Timestamp": timestamp,
                "CheckoutRequestID": checkout_request_id,
            },
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json",
            },
            timeout=15,
        )
        # Daraja answers with an error while the customer is still mid-prompt.
        if response.status_code != 200:
            return None
        data = response.json()
        if "ResultCode" not in data:
            return None

        code = int(data["ResultCode"])
        status, message = interpret_result(code, data.get("ResultDesc", ""))
        return {
            "checkout_request_id": checkout_request_id,
            "status": status,
            "result_code": code,
            "message": message,
            "receipt_number": None,
            "amount": None,
            "phone_number": None,
        }
