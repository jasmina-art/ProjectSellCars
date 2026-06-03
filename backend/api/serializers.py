from rest_framework import serializers
from .models import Car, Reservation, AboutUs


class CarSerializer(serializers.ModelSerializer):
    pricePerDay = serializers.FloatField(source='price_per_day')
    fuelType = serializers.CharField(source='fuel_type')
    imageUrl = serializers.CharField(source='image_url')

    class Meta:
        model = Car
        fields = [
            'id', 'make', 'model', 'year',
            'pricePerDay', 'fuelType', 'acceleration',
            'seats', 'transmission', 'available',
            'imageUrl', 'description', 'featured',
        ]


class CarInputSerializer(serializers.ModelSerializer):
    pricePerDay = serializers.FloatField(source='price_per_day', required=True)
    fuelType = serializers.CharField(source='fuel_type', required=True)
    imageUrl = serializers.CharField(source='image_url', required=True)

    class Meta:
        model = Car
        fields = [
            'make', 'model', 'year',
            'pricePerDay', 'fuelType', 'acceleration',
            'seats', 'transmission', 'available',
            'imageUrl', 'description', 'featured',
        ]


class CarUpdateSerializer(serializers.ModelSerializer):
    pricePerDay = serializers.FloatField(source='price_per_day', required=False)
    fuelType = serializers.CharField(source='fuel_type', required=False)
    imageUrl = serializers.CharField(source='image_url', required=False)

    class Meta:
        model = Car
        fields = [
            'make', 'model', 'year',
            'pricePerDay', 'fuelType', 'acceleration',
            'seats', 'transmission', 'available',
            'imageUrl', 'description', 'featured',
        ]
        extra_kwargs = {f: {'required': False} for f in [
            'make', 'model', 'year', 'acceleration',
            'seats', 'transmission', 'available', 'description', 'featured',
        ]}


class CarNestedSerializer(serializers.ModelSerializer):
    """Minimal car info embedded in reservation responses."""
    pricePerDay = serializers.FloatField(source='price_per_day')
    fuelType = serializers.CharField(source='fuel_type')
    imageUrl = serializers.CharField(source='image_url')

    class Meta:
        model = Car
        fields = ['id', 'make', 'model', 'year', 'pricePerDay', 'fuelType', 'imageUrl']


class ReservationSerializer(serializers.ModelSerializer):
    carId = serializers.IntegerField(source='car_id')
    car = CarNestedSerializer(read_only=True)
    userEmail = serializers.CharField(source='user_email', allow_null=True, required=False)
    fullName = serializers.CharField(source='full_name')
    startDate = serializers.CharField(source='start_date')
    endDate = serializers.CharField(source='end_date')
    paymentMethod = serializers.CharField(source='payment_method')
    deliveryLat = serializers.FloatField(source='delivery_lat', allow_null=True, required=False)
    deliveryLng = serializers.FloatField(source='delivery_lng', allow_null=True, required=False)
    deliveryAddress = serializers.CharField(source='delivery_address', allow_null=True, required=False)
    totalPrice = serializers.FloatField(source='total_price', allow_null=True, required=False)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Reservation
        fields = [
            'id', 'carId', 'car',
            'userEmail', 'fullName', 'phone',
            'startDate', 'endDate', 'paymentMethod', 'status',
            'deliveryLat', 'deliveryLng', 'deliveryAddress',
            'totalPrice', 'createdAt',
        ]
        read_only_fields = ['id', 'status', 'createdAt']


class ReservationInputSerializer(serializers.ModelSerializer):
    carId = serializers.IntegerField(source='car_id')
    userEmail = serializers.CharField(source='user_email', allow_blank=True, required=False, allow_null=True)
    fullName = serializers.CharField(source='full_name')
    startDate = serializers.CharField(source='start_date')
    endDate = serializers.CharField(source='end_date')
    paymentMethod = serializers.CharField(source='payment_method')
    deliveryLat = serializers.FloatField(source='delivery_lat', required=False, allow_null=True)
    deliveryLng = serializers.FloatField(source='delivery_lng', required=False, allow_null=True)
    deliveryAddress = serializers.CharField(source='delivery_address', required=False, allow_null=True, allow_blank=True)

    class Meta:
        model = Reservation
        fields = [
            'carId', 'userEmail', 'fullName', 'phone',
            'startDate', 'endDate', 'paymentMethod',
            'deliveryLat', 'deliveryLng', 'deliveryAddress',
        ]


class ReservationStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['pending', 'approved', 'rejected', 'delivering'])


class AboutUsSerializer(serializers.ModelSerializer):
    class Meta:
        model = AboutUs
        fields = ['description']
