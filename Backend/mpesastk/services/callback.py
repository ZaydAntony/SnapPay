import logging

from mpesastk.models import Transaction, WebhookEvent
from mpesastk.providers import _PROVIDERS
from .reconcile import apply_result

logger = logging.getLogger(__name__)


def process_callback(data, provider_name):
    logger.info("Processing %s callback", provider_name)
    parsed = _PROVIDERS[provider_name]().parse_callback(data)

    try:
        transaction = Transaction.objects.get(
            checkout_request_id=parsed["checkout_request_id"]
        )
    except Transaction.DoesNotExist:
        logger.warning("Callback for unknown transaction %s", parsed["checkout_request_id"])
        return None

    webhook = WebhookEvent.objects.create(
        transaction=transaction,
        payload=data,
        processed=False,
    )

    transaction = apply_result(transaction, parsed)

    webhook.processed = True
    webhook.save(update_fields=["processed"])
    return transaction
