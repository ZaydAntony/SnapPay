from django.db import models
import uuid
from profiles.models import PaymentProfile
class CheckoutPage(models.Model):
    PAGE_TYPE_CHOICES = [
        ('fixed', 'Fixed'),
        ('flexible', 'Flexible'),
        ('api', 'API'),
    ]

    profile=models.ForeignKey(PaymentProfile, on_delete=models.CASCADE, related_name='checkout_page')
    title = models.CharField(max_length=100)
    description = models.TextField()
    public_id=models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    page_type=models.CharField(max_length=50, choices=PAGE_TYPE_CHOICES)
    fixed_amount=models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    minimum_amount=models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    active=models.BooleanField(default=True)
    created_at=models.DateTimeField(auto_now_add=True)


class Transaction(models.Model):
    TRANSACTION_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
        ('expired', 'Expired'),
    ]

    checkout_page=models.ForeignKey(CheckoutPage, on_delete=models.CASCADE, related_name='transactions')
    amount=models.DecimalField(max_digits=10, decimal_places=2)
    phone_number=models.CharField(max_length=15)
    checkout_request_id=models.CharField(max_length=100, unique=True)
    merchant_request_id=models.CharField(max_length=100, unique=True)
    status=models.CharField(max_length=50, choices=TRANSACTION_STATUS_CHOICES, default='pending')
    receipt_number=models.CharField(max_length=100, null=True, blank=True)
    paid_at=models.DateTimeField(null=True, blank=True)
    result_code=models.IntegerField(null=True, blank=True)
    status_message=models.CharField(max_length=255, blank=True, default='')
    last_checked_at=models.DateTimeField(null=True, blank=True)
    created_at=models.DateTimeField(auto_now_add=True)


class WebhookEvent(models.Model):
    transaction=models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='webhook_events')
    payload=models.JSONField()
    processed=models.BooleanField(default=False)
    received_at=models.DateTimeField(auto_now_add=True)