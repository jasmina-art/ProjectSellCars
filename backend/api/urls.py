from django.urls import path
from . import views

urlpatterns = [
    # Cars
    path('cars', views.car_list, name='car-list'),
    path('cars/featured', views.car_featured, name='car-featured'),
    path('cars/stats', views.car_stats, name='car-stats'),
    path('cars/<int:pk>', views.car_detail, name='car-detail'),

    # Reservations
    path('reservations', views.reservation_list, name='reservation-list'),
    path('reservations/stats', views.reservation_stats, name='reservation-stats'),
    path('reservations/<int:pk>', views.reservation_detail, name='reservation-detail'),
    path('reservations/<int:pk>/status', views.reservation_status, name='reservation-status'),

    # Health
    path('healthz', views.health_check, name='health-check'),

    # About
    path('about', views.about_us, name='about-us'),

    # 2FA
    path('verify-otp', views.verify_otp, name='verify-otp'),
]
