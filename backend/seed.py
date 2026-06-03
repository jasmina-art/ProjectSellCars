"""
Seed script — populates the database with sample luxury car inventory.
Run: python seed.py
"""

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from api.models import Car, Reservation

Car.objects.all().delete()

CARS = [
    {
        "make": "Lamborghini",
        "model": "Huracán EVO",
        "year": 2024,
        "price_per_day": 2500,
        "fuel_type": "petrol",
        "acceleration": "2.9s",
        "seats": 2,
        "transmission": "automatic",
        "available": True,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80",
        "description": "The Lamborghini Huracán EVO is a masterpiece of Italian engineering. With its naturally aspirated V10 engine producing 640 hp, this supercar delivers an unparalleled driving experience with cutting-edge aerodynamics and all-wheel drive."
    },
    {
        "make": "Ferrari",
        "model": "Roma Spider",
        "year": 2024,
        "price_per_day": 3200,
        "fuel_type": "petrol",
        "acceleration": "3.4s",
        "seats": 2,
        "transmission": "automatic",
        "available": True,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1592198084033-aade902d1aae?w=800&q=80",
        "description": "The Ferrari Roma Spider is la dolce vita incarnate — a convertible GT of extraordinary elegance. Its twin-turbocharged V8 produces 620 hp, combining breathtaking performance with timeless Italian style."
    },
    {
        "make": "Rolls-Royce",
        "model": "Ghost Black Badge",
        "year": 2024,
        "price_per_day": 5000,
        "fuel_type": "petrol",
        "acceleration": "4.5s",
        "seats": 5,
        "transmission": "automatic",
        "available": True,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1563720223523-3cd5c7a84f69?w=800&q=80",
        "description": "The Rolls-Royce Ghost Black Badge is the darkest expression of Ghost — a haven of tranquillity powered by a twin-turbocharged V12. For those who demand the absolute pinnacle of luxury automotive craftsmanship."
    },
    {
        "make": "Porsche",
        "model": "911 Turbo S",
        "year": 2024,
        "price_per_day": 1800,
        "fuel_type": "petrol",
        "acceleration": "2.7s",
        "seats": 4,
        "transmission": "automatic",
        "available": True,
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
        "description": "The Porsche 911 Turbo S is the ultimate expression of the iconic 911 lineage. With 650 hp and Porsche's legendary all-wheel drive, it achieves supercar performance in a perfectly refined package."
    },
    {
        "make": "McLaren",
        "model": "720S",
        "year": 2023,
        "price_per_day": 2800,
        "fuel_type": "petrol",
        "acceleration": "2.8s",
        "seats": 2,
        "transmission": "automatic",
        "available": True,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
        "description": "The McLaren 720S is a true technological tour de force. Its 4.0-litre twin-turbocharged V8 delivers 720 PS through a carbon fibre Monocage II chassis, making every journey an extraordinary event."
    },
    {
        "make": "Bentley",
        "model": "Continental GT Speed",
        "year": 2024,
        "price_per_day": 3500,
        "fuel_type": "petrol",
        "acceleration": "3.6s",
        "seats": 4,
        "transmission": "automatic",
        "available": True,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80",
        "description": "The Bentley Continental GT Speed is the ultimate expression of Bentley's GT philosophy. Its W12 engine delivers 659 hp, paired with handcrafted luxury appointments that define the very meaning of grand touring."
    },
    {
        "make": "Tesla",
        "model": "Model S Plaid",
        "year": 2024,
        "price_per_day": 900,
        "fuel_type": "electric",
        "acceleration": "1.99s",
        "seats": 5,
        "transmission": "automatic",
        "available": True,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=80",
        "description": "The Tesla Model S Plaid redefines what an electric vehicle can achieve. With tri-motor all-wheel drive producing over 1,020 hp, it is the fastest accelerating production car ever made — wrapped in minimalist luxury."
    },
    {
        "make": "Aston Martin",
        "model": "DBS 770 Ultimate",
        "year": 2024,
        "price_per_day": 4200,
        "fuel_type": "petrol",
        "acceleration": "3.2s",
        "seats": 4,
        "transmission": "automatic",
        "available": False,
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1617814076668-ae7c39a8e890?w=800&q=80",
        "description": "The Aston Martin DBS 770 Ultimate is the most powerful production Aston Martin ever built. Its 5.2-litre twin-turbocharged V12 produces 770 PS, making it a fitting finale to the DBS chapter — raw, visceral perfection."
    },
]

for data in CARS:
    Car.objects.create(**data)

print(f"Seeded {len(CARS)} cars successfully.")
