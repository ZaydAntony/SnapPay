from abc import ABC, abstractmethod


class BaseProvider(ABC):
#Common interface every payment provider adapter implements.
    @abstractmethod
    def initiate_push(self, request, checkout_page, phone_number, amount):
        raise NotImplementedError

    @abstractmethod
    def parse_callback(self, payload):
        raise NotImplementedError