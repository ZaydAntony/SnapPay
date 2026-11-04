from .daraja import DarajaProvider
from .kcb_buni import KcbBuniProvider

_PROVIDERS = {
    "daraja": DarajaProvider,
    "kcb_buni": KcbBuniProvider,
}


def get_provider(profile):
    # selection based provider options
    try:
        provider_class = _PROVIDERS[profile.provider]
    except KeyError:
        raise ValueError(f"Unsupported payment provider: {profile.provider!r}")
    return provider_class()