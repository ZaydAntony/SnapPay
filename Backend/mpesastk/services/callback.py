from django.utils import timezone

from mpesastk.models import Transaction, WebhookEvent
from mpesastk.providers import _PROVIDERS
import logging
from merchantsplits.services import apply_split

logger=logging.getLogger(__name__)

def process_callback(data, provider_name):
    logger.info("Initiating callback processing")
    provider_class = _PROVIDERS[provider_name]
    parsed = provider_class().parse_callback(data)

    transaction = Transaction.objects.get(
        checkout_request_id=parsed["checkout_request_id"]
    )

    webhook = WebhookEvent.objects.create(
        transaction=transaction,
        payload=data,
        processed=False,
    )

    transaction.status = parsed["status"]

    if parsed["status"] == "completed":
        transaction.receipt_number = parsed["receipt_number"]
        if parsed["amount"] is not None:
            transaction.amount = parsed["amount"]
        if parsed["phone_number"] is not None:
            transaction.phone_number = parsed["phone_number"]
        transaction.paid_at = timezone.now()

    transaction.save()
    if parsed["status"] == "completed":
        apply_split(transaction)

    webhook.processed = True
    webhook.save()

    return transaction