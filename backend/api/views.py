from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Car, Reservation
from .serializers import (
    CarSerializer, CarInputSerializer, CarUpdateSerializer,
    ReservationSerializer, ReservationInputSerializer,
    ReservationStatusUpdateSerializer,
)


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok'})


# ---------------------------------------------------------------------------
# Cars
# ---------------------------------------------------------------------------

@api_view(['GET', 'POST'])
def car_list(request):
    if request.method == 'GET':
        qs = Car.objects.all()
        fuel_type = request.query_params.get('fuelType')
        available = request.query_params.get('available')
        min_price = request.query_params.get('minPrice')
        max_price = request.query_params.get('maxPrice')

        if fuel_type:
            qs = qs.filter(fuel_type__iexact=fuel_type)
        if available is not None:
            qs = qs.filter(available=(available.lower() == 'true'))
        if min_price:
            qs = qs.filter(price_per_day__gte=float(min_price))
        if max_price:
            qs = qs.filter(price_per_day__lte=float(max_price))

        serializer = CarSerializer(qs, many=True)
        return Response(serializer.data)

    # POST
    serializer = CarInputSerializer(data=request.data)
    if serializer.is_valid():
        car = serializer.save()
        return Response(CarSerializer(car).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def car_featured(request):
    qs = Car.objects.filter(featured=True, available=True)
    serializer = CarSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def car_stats(request):
    from django.db.models import Count
    all_cars = Car.objects.all()
    total = all_cars.count()
    available = all_cars.filter(available=True).count()
    unavailable = total - available

    fuel_breakdown = {}
    for row in all_cars.values('fuel_type').annotate(cnt=Count('id')):
        fuel_breakdown[row['fuel_type']] = row['cnt']

    return Response({
        'total': total,
        'available': available,
        'unavailable': unavailable,
        'fuelBreakdown': fuel_breakdown,
    })


@api_view(['GET', 'PATCH', 'DELETE'])
def car_detail(request, pk):
    try:
        car = Car.objects.get(pk=pk)
    except Car.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(CarSerializer(car).data)

    if request.method == 'PATCH':
        serializer = CarUpdateSerializer(car, data=request.data, partial=True)
        if serializer.is_valid():
            car = serializer.save()
            return Response(CarSerializer(car).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # DELETE
    car.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# Reservations
# ---------------------------------------------------------------------------

@api_view(['GET', 'POST'])
def reservation_list(request):
    if request.method == 'GET':
        qs = Reservation.objects.select_related('car').all()
        filter_status = request.query_params.get('status')
        user_email = request.query_params.get('userEmail')

        if filter_status:
            qs = qs.filter(status=filter_status)
        if user_email:
            qs = qs.filter(user_email=user_email)

        serializer = ReservationSerializer(qs, many=True)
        return Response(serializer.data)

    # POST
    serializer = ReservationInputSerializer(data=request.data)
    if serializer.is_valid():
        reservation = serializer.save()
        return Response(
            ReservationSerializer(
                Reservation.objects.select_related('car').get(pk=reservation.pk)
            ).data,
            status=status.HTTP_201_CREATED,
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def reservation_stats(request):
    qs = Reservation.objects.all()
    return Response({
        'total': qs.count(),
        'pending': qs.filter(status='pending').count(),
        'approved': qs.filter(status='approved').count(),
        'rejected': qs.filter(status='rejected').count(),
        'delivering': qs.filter(status='delivering').count(),
    })


@api_view(['GET'])
def reservation_detail(request, pk):
    try:
        reservation = Reservation.objects.select_related('car').get(pk=pk)
    except Reservation.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    return Response(ReservationSerializer(reservation).data)


@api_view(['PATCH'])
def reservation_status(request, pk):
    try:
        reservation = Reservation.objects.get(pk=pk)
    except Reservation.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    serializer = ReservationStatusUpdateSerializer(data=request.data)
    if serializer.is_valid():
        reservation.status = serializer.validated_data['status']
        reservation.save()
        return Response(
            ReservationSerializer(
                Reservation.objects.select_related('car').get(pk=reservation.pk)
            ).data
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def about_us(request):
    from .models import AboutUs
    from .serializers import AboutUsSerializer
    obj = AboutUs.objects.first()
    desc = "AURA - Excellence Redefined. Our mission is to provide access to the world's most exclusive automotive masterpieces."
    if not obj:
        obj = AboutUs.objects.create(description=desc)
    else:
        obj.description = desc
        obj.save()
    return Response(AboutUsSerializer(obj).data)


@api_view(['POST'])
def verify_otp(request):
    code = request.data.get('code')
    if code == '123456':
        return Response({"verified": True})
    return Response({"verified": False}, status=status.HTTP_400_BAD_REQUEST)
