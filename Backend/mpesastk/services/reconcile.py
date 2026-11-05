"""Keeps Transaction status honest.

M-Pesa tells us the outcome through a callback, but callbacks can be late,
lost, or arrive while the app is restarting. So whenever someone is looking at
a pending transaction (the customer's checkout page, or the merchant's
transactions list) we also ask the provider directly, and we never leave a
payment "pending" forever.
"""
import logging
from datetime import timedelta

from django.db import transaction as db_transaction
from django.db.models import F
from django.utils import timezone

from mpesastk.models import Transaction
from mpesastk.providers import get_provider
from .results import EXPIRED_MESSAGE

logger = logging.getLogger(__name__)

FIRST_CHECK_DELAY = timedelta(seconds=8)   # give the customer time to see the prompt
MIN_CHECK_INTERVAL = timedelta(seconds=5)  # don't hammer the provider
PENDING_EXPIRY = timedelta(minutes=5)      # an unanswered prompt is dead by now
MERCHANT_SWEEP_LIMIT = 3                   # provider lookups per transactions-list request


def apply_result(transaction, parsed):
    """Write a parsed provider result onto a transaction. Safe to call twice."""
    with db_transaction.atomic():
        tx = Transaction.objects.select_for_update().get(pk=transaction.pk)

        if tx.status == "completed":
            return tx  # never walk a successful payment backwards

        tx.status = parsed["status"]
        tx.result_code = parsed.get("result_code")
        tx.status_message = parsed.get("message", "")

        if parsed["status"] == "completed":
            if parsed.get("receipt_number"):
                tx.receipt_number = parsed["receipt_number"]
            if parsed.get("amount") is not None:
                tx.amount = parsed["amount"]
            if parsed.get("phone_number") is not None:
                tx.phone_number = str(parsed["phone_number"])
            tx.paid_at = timezone.now()

        tx.save()
        return tx


def refresh_transaction(tx):
    """Resolve a pending transaction if we can. Returns the (possibly updated) transaction."""
    if tx.status != "pending":
        return tx

    now = timezone.now()
    age = now - tx.created_at
    due = age >= FIRST_CHECK_DELAY and (
        tx.last_checked_at is None or now - tx.last_checked_at >= MIN_CHECK_INTERVAL
    )

    if due:
        Transaction.objects.filter(pk=tx.pk).update(last_checked_at=now)
        tx.last_checked_at = now
        try:
            profile = tx.checkout_page.profile
            parsed = get_provider(profile).query_status(profile, tx.checkout_request_id)
        except Exception:
            logger.warning("Status lookup failed for %s", tx.checkout_request_id, exc_info=True)
            parsed = None
        if parsed:
            tx = apply_result(tx, parsed)

    if tx.status == "pending" and age >= PENDING_EXPIRY:
        tx = apply_result(
            tx,
            {"status": "expired", "result_code": None, "message": EXPIRED_MESSAGE},
        )

    return tx


def sweep_pending(queryset):
    """Resolve a few of a merchant's stalest pending transactions."""
    pending = (
        queryset.filter(status="pending")
        .order_by(F("last_checked_at").asc(nulls_first=True), "created_at")[:MERCHANT_SWEEP_LIMIT]
    )
    for tx in pending:
        refresh_transaction(tx)
