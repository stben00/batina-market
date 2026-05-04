from django.db import migrations


class Migration(migrations.Migration):
    """No-op. Модель Order вынесена в приложение orders."""

    dependencies = [("products", "0005_banner_alter_product_category")]
    operations = []
