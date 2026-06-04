import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useListReservations } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { User, LogOut, ArrowRight, Settings } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Profile() {
  const { user, loading } = useFirebaseAuth();
  const [, setLocation] = useLocation();

  const { data: reservations, isLoading: loadingReservations } = useListReservations(
    { userEmail: user?.email || undefined },
    { query: { enabled: !!user?.email } as any }
  );

  if (loading) return <div className="min-h-screen bg-background pt-32 text-center text-muted-foreground">Loading profile...</div>;

  if (!user) {
    setLocation("/login");
    return null;
  }

  const handleLogout = async () => {
    await signOut(auth);
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-8 max-w-5xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12 border-b border-white/10 pb-12">
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24 border-2 border-primary/30">
               <AvatarFallback className="bg-black text-primary text-2xl font-serif">
                 {user.email?.charAt(0).toUpperCase() || 'U'}
               </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-serif font-bold text-white mb-1">CLIENT <span className="text-primary italic">PROFILE</span></h1>
              <p className="text-muted-foreground font-light">{user.email}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" className="border-white/10 hover:bg-white/5">
              <Settings className="h-4 w-4 mr-2" /> Settings
            </Button>
            <Button variant="destructive" onClick={handleLogout} className="bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>

        <h2 className="text-2xl font-serif font-bold tracking-tight mb-8">YOUR <span className="text-primary italic">RESERVATIONS</span></h2>

        {loadingReservations ? (
           <div className="space-y-4">
             {[1,2].map(i => <div key={i} className="h-32 bg-white/5 rounded-xl animate-pulse" />)}
           </div>
        ) : !reservations || reservations.length === 0 ? (
          <Card className="bg-card/30 border-white/5 border-dashed">
            <CardContent className="p-12 text-center text-muted-foreground">
              <p className="text-lg font-light mb-4">You have no active or past reservations.</p>
              <Link href="/cars">
                <Button className="bg-primary text-black hover:bg-primary/90 uppercase tracking-widest text-xs">Browse Fleet</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reservations.map(res => (
              <Card key={res.id} className="bg-card/50 border-white/5 hover:border-white/10 transition-colors rounded-xl overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-48 h-32 md:h-auto bg-black/40">
                    {res.car && <img src={res.car.imageUrl} alt={res.car.make} className="w-full h-full object-cover" />}
                  </div>
                  <div className="p-6 flex-grow flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold
                          ${res.status === 'approved' ? 'bg-green-500/20 text-green-500' : 
                            res.status === 'rejected' ? 'bg-red-500/20 text-red-500' : 
                            res.status === 'delivering' ? 'bg-primary/20 text-primary' : 
                            'bg-blue-500/20 text-blue-500'}`}>
                          {res.status}
                        </span>
                        <span className="text-muted-foreground text-xs font-mono">#{res.id.toString().padStart(5,'0')}</span>
                      </div>
                      <h3 className="text-xl font-serif font-bold">{res.car?.make} <span className="font-light">{res.car?.model}</span></h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(res.startDate), "MMM d")} - {format(new Date(res.endDate), "MMM d, yyyy")}
                      </p>
                    </div>
                    
                    <Link href={`/reservations/${res.id}`}>
                      <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 w-full md:w-auto">
                        View Details <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
