from django.db import models


class Car(models.Model):
    make = models.CharField(max_length=255)
    model = models.CharField(max_length=255)
    year = models.IntegerField()
    price_per_day = models.FloatField()
    fuel_type = models.CharField(max_length=50)
    acceleration = models.CharField(max_length=50)
    seats = models.IntegerField(null=True, blank=True)
    transmission = models.CharField(max_length=50, null=True, blank=True)
    available = models.BooleanField(default=True)
    image_url = models.TextField()
    description = models.TextField()
    featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.make} {self.model} ({self.year})"


class Reservation(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('delivering', 'Delivering'),
    ]

    car = models.ForeignKey(Car, on_delete=models.CASCADE, related_name='reservations')
    user_email = models.CharField(max_length=255, null=True, blank=True)
    full_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=255)
    start_date = models.CharField(max_length=255)
    end_date = models.CharField(max_length=255)
    payment_method = models.CharField(max_length=50)
    status = models.CharField(max_length=50, default='pending', choices=STATUS_CHOICES)
    delivery_lat = models.FloatField(null=True, blank=True)
    delivery_lng = models.FloatField(null=True, blank=True)
    delivery_address = models.TextField(null=True, blank=True)
    total_price = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Reservation #{self.id} - {self.full_name}"


class AboutUs(models.Model):
    description = models.TextField(default="We provide the world's most exclusive automotive masterpieces, focused on elite clients who demand perfection.")

    def __str__(self):
        return "About Us Content"
