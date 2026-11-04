from django.contrib.auth.models import AbstractUser
from django.db import models
from profiles.services.encryption import EncryptionService

class User(AbstractUser):
    email = models.EmailField(unique=True, null=False)
    updated_at = models.DateTimeField(auto_now=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    def __str__(self):
        return self.username

class PaymentProfile(models.Model):
    SHORT_CODE_TYPE_CHOICES = [
        ('till', 'Till'),
        ('paybill', 'Paybill'),
    ]

    PROVIDER_CHOICES =[
        ('daraja', 'Daraja (Mpesa)'),
        ('kcb', 'KCB Buni')
    ]


    PROVIDER_REQUIRED_CREDENTIALS ={
        'daraja':['consumer_key','consumer_secret', 'passkey'],
        'kcb_buni': ['consumer_key', 'consumer_secret'],
    }
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payment_profile')
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES, default='daraja')
    business_name = models.CharField(max_length=255)
    short_code = models.CharField(max_length=20)
    short_code_type = models.CharField(max_length=50, choices=SHORT_CODE_TYPE_CHOICES)
    credentials= models.JSONField(default=dict, blank=True)
    active = models.BooleanField(default=True)
    phone_number = models.CharField(max_length=15)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.business_name

    def get_credential(self,key):
        encrypted = self.credentials.get(key)
        if not encrypted:
            return None
        return EncryptionService.decrypt(encrypted)

# Configured to now handle both daraja and kcb buni effectively