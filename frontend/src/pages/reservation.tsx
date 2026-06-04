import { useRoute, Link } from "wouter";
import { useGetReservation } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, XCircle, Truck, Calendar, MapPin, CreditCard, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function Reservation() {
  const [, params] = useRoute("/reservations/:id");
  const id = parseInt(params?.id || "0");
  const { data: reservation, isLoading } = useGetReservation(id, { query: { enabled: !!id } as any });

  if (isLoading) {
    return <div className="min-h-screen bg-background pt-32 pb-24 animate-pulse flex items-center justify-center">Loading...</div>;
  }

  if (!reservation) {
    return <div className="min-h-screen bg-background pt-32 text-center">Reservation not found.</div>;
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "approved": return { icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20", label: "Confirmed" };
      case "rejected": return { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20", label: "Declined" };
      case "delivering": return { icon: Truck, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20", label: "In Transit" };
      default: return { icon: Clock, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20", label: "Reviewing" };
    }
  };

  const StatusIcon = getStatusConfig(reservation.status).icon;
  const statusConfig = getStatusConfig(reservation.status);

  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-8 max-w-3xl">
        <div className="text-center mb-10">
          <div className={`mx-auto w-20 h-20 rounded-full ${statusConfig.bg} flex items-center justify-center mb-6`}>
            <StatusIcon className={`h-10 w-10 ${statusConfig.color}`} />
          </div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-2">RESERVATION <span className="text-primary italic">STATUS</span></h1>
          <p className="text-muted-foreground font-light">Booking Reference: #{reservation.id.toString().padStart(5, '0')}</p>
        </div>

        <Card className="bg-card/50 backdrop-blur border-white/10 overflow-hidden rounded-2xl shadow-2xl">
          <div className={`p-4 border-b border-white/5 flex items-center justify-center gap-2 ${statusConfig.bg}`}>
             <p className={`font-bold uppercase tracking-widest text-sm ${statusConfig.color}`}>{statusConfig.label}</p>
          </div>
          
          <CardContent className="p-8">
            {reservation.car && (
              <div className="flex items-center gap-6 mb-8 p-4 bg-black/40 rounded-xl border border-white/5">
                <img src={reservation.car.imageUrl} alt={reservation.car.make} className="w-24 h-16 object-cover rounded-lg" />
                <div>
                  <h3 className="text-xl font-serif font-bold">{reservation.car.make} <span className="font-light">{reservation.car.model}</span></h3>
                  <p className="text-primary text-sm font-bold uppercase tracking-wider mt-1">${reservation.car.pricePerDay} / day</p>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" /> Schedule
                  </h4>
                  <div className="bg-black/30 rounded-lg p-4 border border-white/5">
                    <p className="font-medium">{format(new Date(reservation.startDate), "MMMM d, yyyy")}</p>
                    <div className="text-center py-1 text-muted-foreground"><ChevronRight className="h-4 w-4 inline rotate-90 md:rotate-0" /></div>
                    <p className="font-medium">{format(new Date(reservation.endDate), "MMMM d, yyyy")}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" /> Payment
                  </h4>
                  <p className="capitalize font-medium">{reservation.paymentMethod}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Client Details</h4>
                  <p className="font-medium">{reservation.fullName}</p>
                  <p className="text-muted-foreground text-sm">{reservation.phone}</p>
                  {reservation.userEmail && <p className="text-muted-foreground text-sm">{reservation.userEmail}</p>}
                </div>

                {(reservation.deliveryAddress || reservation.deliveryLat) && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" /> Delivery
                    </h4>
                    <p className="text-sm font-medium">{reservation.deliveryAddress || "Coordinates provided"}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-10 pt-8 border-t border-white/10 flex justify-center">
               <Link href="/profile">
                 <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary hover:text-black uppercase tracking-widest text-xs px-8 h-12 rounded-lg">
                   View All Bookings
                 </Button>
               </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
