from django.db import migrations


class Migration(migrations.Migration):
    """No-op. Модель Order вынесена в приложение orders."""

    dependencies = [("products", "0006_alter_banner_options_order")]
    operations = []
