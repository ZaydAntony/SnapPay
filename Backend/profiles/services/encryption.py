from cryptography.fernet import Fernet
from django.conf import settings


class EncryptionService:

    cipher = Fernet(settings.ENCRYPTION_KEY.encode())

    @classmethod
    def encrypt(cls, value: str) -> str:
        if not value:
            return value

        encrypted = cls.cipher.encrypt(value.encode())
        return encrypted.decode()

    @classmethod
    def decrypt(cls, value: str) -> str:
        if not value:
            return value

        decrypted = cls.cipher.decrypt(value.encode())
        return decrypted.decode()

    @classmethod
    def encrypt_dict(cls, values: dict) -> dict:
        # Geberally encrypting the credentials per provider in there respective dictionaries
        if not values:
            return {}
        return {key: cls.encrypt(str(value)) for key, value in values.items()}

    @classmethod
    def decrypt_dict(cls, values: dict) -> dict:
        if not values:
            return {}
        return {key: cls.decrypt(value) for key, value in values.items()}