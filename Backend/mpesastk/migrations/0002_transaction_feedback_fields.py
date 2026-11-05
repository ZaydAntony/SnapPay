from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('mpesastk', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='transaction',
            name='result_code',
            field=models.IntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='transaction',
            name='status_message',
            field=models.CharField(blank=True, default='', max_length=255),
        ),
        migrations.AddField(
            model_name='transaction',
            name='last_checked_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='transaction',
            name='status',
            field=models.CharField(
                choices=[
                    ('pending', 'Pending'),
                    ('completed', 'Completed'),
                    ('failed', 'Failed'),
                    ('cancelled', 'Cancelled'),
                    ('expired', 'Expired'),
                ],
                default='pending',
                max_length=50,
            ),
        ),
    ]
