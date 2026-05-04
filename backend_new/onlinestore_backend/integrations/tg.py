from __future__ import annotations

from typing import TYPE_CHECKING

from telegram import Bot

from onlinestore_backend.core.config import config

if TYPE_CHECKING:
    from onlinestore_backend.apps.orders.models import Order


_bot: Bot | None = None


def _get_bot() -> Bot | None:
    global _bot
    if _bot is not None:
        return _bot
    if not config.telegram or not config.telegram.token:
        return None
    _bot = Bot(token=config.telegram.token)
    return _bot


async def send_order_notification(order: "Order") -> None:
    bot = _get_bot()
    if bot is None:
        return

    lines = [
        "📦 *Новый заказ!*",
        f"№ {order.id}",
        f"Имя: {order.name}",
        f"Телефон: {order.phone}",
    ]
    if order.email:
        lines.append(f"E-mail: {order.email}")
    if order.comment:
        lines.append(f"Комментарий: {order.comment}")
    lines.append("")
    lines.append("*Состав:*")
    for item in order.items.all():
        lines.append(f"• {item.title} × {item.quantity} = {item.total:.2f} ₸")
    lines.append("")
    lines.append(f"*Итого: {order.total_price:.2f} ₸*")

    await bot.send_message(
        chat_id=config.telegram.chat_id,
        text="\n".join(lines),
        parse_mode="Markdown",
    )
