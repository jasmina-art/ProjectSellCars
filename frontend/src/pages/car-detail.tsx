import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useGetCar, useCreateReservation } from "@workspace/api-client-react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { Fuel, Gauge, Users, Settings2, MapPin, Calendar, CreditCard, Banknote, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CarDetail() {
  const [, params] = useRoute("/cars/:id");
  const id = parseInt(params?.id || "0");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useFirebaseAuth();

  const { data: car, isLoading: loadingCar } = useGetCar(id, { query: { enabled: !!id } as any });
  const createReservation = useCreateReservation();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  
  const [isProcessing, setIsProcessing] = useState(false);

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        toast({ title: "Location acquired", description: "Your current coordinates have been saved." });
      }, () => {
        toast({ variant: "destructive", title: "Location error", description: "Could not get your location. Please type an address." });
      });
    } else {
      toast({ variant: "destructive", title: "Unsupported", description: "Geolocation is not supported by your browser." });
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car) return;
    
    if (!user) {
      toast({ title: "Authentication required", description: "Please log in to book a vehicle." });
      setLocation("/login");
      return;
    }

    setIsProcessing(true);
    
    try {
      createReservation.mutate({
        data: {
          carId: car.id,
          userEmail: user.email || undefined,
          fullName,
          phone,
          startDate,
          endDate,
          paymentMethod,
          deliveryAddress,
          deliveryLat: lat || undefined,
          deliveryLng: lng || undefined
        }
      }, {
        onSuccess: (res) => {
          setTimeout(() => {
            setLocation(`/reservations/${res.id}`);
          }, 2000);
        },
        onError: () => {
          setIsProcessing(false);
          toast({ variant: "destructive", title: "Booking failed", description: "There was an error processing your reservation." });
        }
      });
    } catch (err) {
      setIsProcessing(false);
    }
  };

  if (loadingCar) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-background">
        <h1 className="text-3xl font-serif text-white mb-4">Vehicle Not Found</h1>
        <Button onClick={() => setLocation("/cars")} variant="outline">Return to Fleet</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-24 relative">
      <AnimatePresence>
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="h-16 w-16 border-t-2 border-r-2 border-primary rounded-full mb-8"
            />
            <h2 className="text-3xl font-serif text-primary tracking-widest uppercase">Processing</h2>
            <p className="text-muted-foreground mt-2 font-light">Securing your reservation...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full h-[50vh] md:h-[70vh] relative mb-12">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background z-10" />
        <img 
          src={car.imageUrl} 
          alt={`${car.make} ${car.model}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 w-full z-20">
          <div className="container mx-auto px-4 md:px-8 pb-8">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-block bg-primary/20 border border-primary/50 text-primary px-4 py-1.5 rounded-full text-xs uppercase tracking-widest font-bold mb-4 backdrop-blur-md">
                ${car.pricePerDay} / Day
              </div>
              <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight text-white mb-2">{car.make}</h1>
              <h2 className="text-2xl md:text-3xl font-light text-gray-300">{car.model} <span className="text-white/30">|</span> {car.year}</h2>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Details */}
          <div className="lg:col-span-2 space-y-12">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <h3 className="text-2xl font-serif font-bold mb-6 flex items-center gap-4">
                VEHICLE <span className="text-primary italic">OVERVIEW</span>
                <div className="h-px bg-white/10 flex-grow" />
              </h3>
              <p className="text-lg text-gray-300 leading-relaxed font-light">
                {car.description}
              </p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
               <h3 className="text-2xl font-serif font-bold mb-6 flex items-center gap-4">
                TECHNICAL <span className="text-primary italic">SPECS</span>
                <div className="h-px bg-white/10 flex-grow" />
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <Card className="bg-white/5 border-white/10 rounded-xl">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Fuel className="h-8 w-8 text-primary mb-2" />
                    <p className="text-sm text-muted-foreground uppercase tracking-wider">Powertrain</p>
                    <p className="font-medium capitalize">{car.fuelType}</p>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 rounded-xl">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Gauge className="h-8 w-8 text-primary mb-2" />
                    <p className="text-sm text-muted-foreground uppercase tracking-wider">0-100 km/h</p>
                    <p className="font-medium">{car.acceleration}</p>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 rounded-xl">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Users className="h-8 w-8 text-primary mb-2" />
                    <p className="text-sm text-muted-foreground uppercase tracking-wider">Seating</p>
                    <p className="font-medium">{car.seats || 4} Passengers</p>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 rounded-xl">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Settings2 className="h-8 w-8 text-primary mb-2" />
                    <p className="text-sm text-muted-foreground uppercase tracking-wider">Transmission</p>
                    <p className="font-medium capitalize">{car.transmission || 'Automatic'}</p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </div>

          {/* Booking Form */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
            <Card className="bg-card/50 backdrop-blur-md border-white/10 shadow-2xl rounded-2xl sticky top-32">
              <div className="p-6 bg-black/40 border-b border-white/5 rounded-t-2xl">
                <h3 className="text-xl font-serif font-bold">RESERVE <span className="text-primary italic">NOW</span></h3>
              </div>
              <CardContent className="p-6">
                {!car.available ? (
                   <div className="py-8 text-center text-destructive">
                     <p className="font-bold uppercase tracking-widest text-lg mb-2">Not Available</p>
                     <p className="text-sm text-muted-foreground">This vehicle is currently booked.</p>
                   </div>
                ) : (
                  <form onSubmit={handleBooking} className="space-y-6">
                    <div className="space-y-4">
                      <div className="grid gap-2">
                        <Label htmlFor="fullName" className="text-xs uppercase tracking-wider text-muted-foreground">Full Name</Label>
                        <Input id="fullName" required value={fullName} onChange={e => setFullName(e.target.value)} className="bg-black/50 border-white/10 focus-visible:ring-primary/50" />
                      </div>
                      
                      <div className="grid gap-2">
                        <Label htmlFor="phone" className="text-xs uppercase tracking-wider text-muted-foreground">Phone Number</Label>
                        <Input id="phone" required type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="bg-black/50 border-white/10 focus-visible:ring-primary/50" />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="startDate" className="text-xs uppercase tracking-wider text-muted-foreground">Start Date</Label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input id="startDate" required type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="pl-9 bg-black/50 border-white/10 focus-visible:ring-primary/50" />
                          </div>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="endDate" className="text-xs uppercase tracking-wider text-muted-foreground">End Date</Label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input id="endDate" required type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="pl-9 bg-black/50 border-white/10 focus-visible:ring-primary/50" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs uppercase tracking-wider text-muted-foreground">Delivery Location</Label>
                        <Button type="button" variant="ghost" size="sm" onClick={handleGetLocation} className="h-7 text-xs text-primary hover:text-primary hover:bg-primary/10">
                          <MapPin className="h-3 w-3 mr-1" /> Get Current
                        </Button>
                      </div>
                      <Input 
                        placeholder="Enter full delivery address" 
                        value={deliveryAddress} 
                        onChange={e => setDeliveryAddress(e.target.value)}
                        className="bg-black/50 border-white/10 focus-visible:ring-primary/50" 
                      />
                      {lat && lng && (
                        <p className="text-[10px] text-primary/70">GPS Coordinates secured: {lat.toFixed(4)}, {lng.toFixed(4)}</p>
                      )}
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="space-y-4">
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Payment Method</Label>
                      <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-2 gap-4">
                        <div>
                          <RadioGroupItem value="card" id="card" className="peer sr-only" />
                          <Label htmlFor="card" className="flex flex-col items-center justify-between rounded-xl border border-white/10 bg-black/30 p-4 hover:bg-white/5 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                            <CreditCard className="mb-2 h-5 w-5" />
                            <span className="text-sm font-medium">Credit Card</span>
                          </Label>
                        </div>
                        <div>
                          <RadioGroupItem value="cash" id="cash" className="peer sr-only" />
                          <Label htmlFor="cash" className="flex flex-col items-center justify-between rounded-xl border border-white/10 bg-black/30 p-4 hover:bg-white/5 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                            <Banknote className="mb-2 h-5 w-5" />
                            <span className="text-sm font-medium">Cash/Wire</span>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <Button type="submit" className="w-full h-12 bg-primary text-black hover:bg-primary/90 text-sm tracking-[0.2em] uppercase font-bold rounded-lg mt-4">
                      Request Booking
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
