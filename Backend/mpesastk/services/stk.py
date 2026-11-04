from mpesastk.providers import get_provider


def initiate_stk_push(request, checkout_page, phone_number, amount):
    #Looks at checkout_page.profile.provider to pick the right adapter (Daraja, KCB Buni, ...)
    provider = get_provider(checkout_page.profile)
    result = provider.initiate_push(request, checkout_page, phone_number, amount)

    return {
        "CheckoutRequestID": result["checkout_request_id"],
        "MerchantRequestID": result["merchant_request_id"],
        "CustomerMessage": result["customer_message"],
    }