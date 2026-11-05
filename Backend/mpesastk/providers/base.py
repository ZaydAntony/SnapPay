from abc import ABC, abstractmethod


class BaseProvider(ABC):
    # Common interface every payment provider adapter implements.
    @abstractmethod
    def initiate_push(self, request, checkout_page, phone_number, amount):
        raise NotImplementedError

    @abstractmethod
    def parse_callback(self, payload):
        raise NotImplementedError

    def query_status(self, profile, checkout_request_id):
        """Ask the provider where a push stands. Return a parsed result dict,
        or None if it is still processing or the provider can't be asked."""
        return None
