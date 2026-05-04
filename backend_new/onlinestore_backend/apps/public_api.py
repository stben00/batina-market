from ninja import Router

from onlinestore_backend.apps.orders.api.public import router as orders_router
from onlinestore_backend.apps.products.api.public import router as catalog_router

public_router = Router(tags=["public"])
public_router.add_router("/catalog/", catalog_router)
public_router.add_router("/orders/", orders_router)
