"""Turns raw M-Pesa result codes into a status plus a message a customer can act on."""

# code -> (status, message shown to the customer)
_RESULTS = {
    0: ("completed", "Payment received. Thank you!"),
    1: ("failed", "Your M-Pesa balance was too low to complete this payment."),
    17: ("failed", "M-Pesa is limiting requests from this number right now. Please wait a minute and try again."),
    1001: ("failed", "Another M-Pesa transaction is in progress on your phone. Finish it, then try again."),
    1019: ("expired", "The payment request expired before it was completed."),
    1025: ("failed", "We couldn't send the prompt to your phone. Please try again."),
    1032: ("cancelled", "You cancelled the payment request. No money was taken."),
    1037: ("expired", "We didn't get a PIN from your phone in time. No money was taken."),
    2001: ("failed", "The M-Pesa PIN entered was wrong. No money was taken."),
}

PENDING_MESSAGE = "Waiting for you to enter your M-Pesa PIN."
EXPIRED_MESSAGE = "We didn't receive a confirmation in time. If money left your account, you'll get an M-Pesa SMS."


def interpret_result(code, description=""):
    """Return (status, message) for an M-Pesa ResultCode."""
    try:
        code = int(code)
    except (TypeError, ValueError):
        return "failed", "The payment could not be completed. Please try again."
    if code in _RESULTS:
        return _RESULTS[code]
    return "failed", "The payment could not be completed. No money was taken."


def parse_stk_callback(payload):
    """Shared parser for the stkCallback shape used by Daraja and KCB Buni."""
    callback = payload["Body"]["stkCallback"]
    code = int(callback["ResultCode"])
    status, message = interpret_result(code, callback.get("ResultDesc", ""))

    parsed = {
        "checkout_request_id": callback["CheckoutRequestID"],
        "status": status,
        "result_code": code,
        "message": message,
        "receipt_number": None,
        "amount": None,
        "phone_number": None,
    }

    if code == 0:
        items = (callback.get("CallbackMetadata") or {}).get("Item", [])
        metadata = {item["Name"]: item.get("Value") for item in items}
        parsed["receipt_number"] = metadata.get("MpesaReceiptNumber")
        parsed["amount"] = metadata.get("Amount")
        parsed["phone_number"] = metadata.get("PhoneNumber")

    return parsed
