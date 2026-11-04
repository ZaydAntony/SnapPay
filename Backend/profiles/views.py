from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated
from .serializers import ProfileSerializer
from .models import PaymentProfile


class ProfileViewSet(ModelViewSet):
    serializer_class = ProfileSerializer
    permission_classes=[IsAuthenticated]

    def get_queryset(self):
        return PaymentProfile.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    