import { useState } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useLocation } from "wouter";
import { 
  useListCars, useCreateCar, useDeleteCar, useUpdateCar,
  useListReservations, useUpdateReservationStatus, useGetReservationStats 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListCarsQueryKey, getListReservationsQueryKey, getGetReservationStatsQueryKey } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Edit2, Loader2, CheckCircle, XCircle, Truck } from "lucide-react";
import { format } from "date-fns";

export default function Admin() {
  const { user, isAdmin, loading } = useFirebaseAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isAddCarOpen, setIsAddCarOpen] = useState(false);
  const [newCar, setNewCar] = useState({
    make: "", model: "", year: 2024, pricePerDay: 500, fuelType: "petrol",
    acceleration: "3.0s", seats: 4, transmission: "automatic",
    available: true, imageUrl: "", description: "", featured: false
  });

  const { data: cars, isLoading: loadingCars } = useListCars();
  const { data: reservations, isLoading: loadingRes } = useListReservations();
  const { data: stats } = useGetReservationStats();

  const createCar = useCreateCar();
  const updateCar = useUpdateCar();
  const deleteCar = useDeleteCar();
  const updateStatus = useUpdateReservationStatus();

  if (loading) return <div className="min-h-screen bg-background pt-32 text-center">Checking credentials...</div>;
  if (!user || !isAdmin) {
    setLocation("/");
    return null;
  }

  const handleAddCar = (e: React.FormEvent) => {
    e.preventDefault();
    createCar.mutate({ data: newCar }, {
      onSuccess: () => {
        setIsAddCarOpen(false);
        queryClient.invalidateQueries({ queryKey: getListCarsQueryKey() });
        toast({ title: "Car Added", description: "Vehicle added to inventory successfully." });
      }
    });
  };

  const handleToggleAvailable = (id: number, currentAvailable: boolean) => {
    updateCar.mutate({ id, data: { available: !currentAvailable } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCarsQueryKey() })
    });
  };

  const handleDeleteCar = (id: number) => {
    if (confirm("Are you sure you want to delete this vehicle?")) {
      deleteCar.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListCarsQueryKey() });
          toast({ title: "Car Deleted", description: "Vehicle removed from inventory." });
        }
      });
    }
  };

  const handleUpdateStatus = (id: number, status: string) => {
    updateStatus.mutate({ id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReservationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetReservationStatsQueryKey() });
        toast({ title: "Status Updated", description: `Reservation marked as ${status}.` });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-2">MANAGEMENT <span className="text-primary italic">CONSOLE</span></h1>
          <p className="text-muted-foreground font-light">Fleet and Client Reservation Administration</p>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-card/50 p-4 rounded-xl border border-white/5">
              <p className="text-xs uppercase text-muted-foreground mb-1">Total</p>
              <p className="text-2xl font-serif text-white">{stats.total}</p>
            </div>
            <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
              <p className="text-xs uppercase text-blue-500 mb-1">Pending</p>
              <p className="text-2xl font-serif text-blue-500">{stats.pending}</p>
            </div>
            <div className="bg-green-500/10 p-4 rounded-xl border border-green-500/20">
              <p className="text-xs uppercase text-green-500 mb-1">Approved</p>
              <p className="text-2xl font-serif text-green-500">{stats.approved}</p>
            </div>
            <div className="bg-primary/10 p-4 rounded-xl border border-primary/20">
              <p className="text-xs uppercase text-primary mb-1">Delivering</p>
              <p className="text-2xl font-serif text-primary">{stats.delivering}</p>
            </div>
            <div className="bg-red-500/10 p-4 rounded-xl border border-red-500/20">
              <p className="text-xs uppercase text-red-500 mb-1">Rejected</p>
              <p className="text-2xl font-serif text-red-500">{stats.rejected}</p>
            </div>
          </div>
        )}

        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full md:w-[400px] grid-cols-2 mb-8 bg-black/40 border border-white/10 rounded-lg p-1">
            <TabsTrigger value="orders" className="data-[state=active]:bg-primary data-[state=active]:text-black rounded">Reservations</TabsTrigger>
            <TabsTrigger value="inventory" className="data-[state=active]:bg-primary data-[state=active]:text-black rounded">Inventory</TabsTrigger>
          </TabsList>
          
          <TabsContent value="orders">
            <div className="bg-card/40 border border-white/10 rounded-xl overflow-hidden">
              <Table>
                <TableHeader className="bg-black/40">
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead>ID</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingRes ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : reservations?.map((res) => (
                    <TableRow key={res.id} className="border-white/5 border-b">
                      <TableCell className="font-mono text-xs text-muted-foreground">#{res.id}</TableCell>
                      <TableCell>
                        <p className="font-medium">{res.fullName}</p>
                        <p className="text-xs text-muted-foreground">{res.phone}</p>
                      </TableCell>
                      <TableCell className="font-medium">{res.car?.make} {res.car?.model}</TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(res.startDate), "MMM d")} - {format(new Date(res.endDate), "MMM d")}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold
                          ${res.status === 'approved' ? 'bg-green-500/20 text-green-500' : 
                            res.status === 'rejected' ? 'bg-red-500/20 text-red-500' : 
                            res.status === 'delivering' ? 'bg-primary/20 text-primary' : 
                            'bg-blue-500/20 text-blue-500'}`}>
                          {res.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        {res.status === 'pending' && (
                          <>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-green-500 hover:bg-green-500/10 hover:text-green-500" onClick={() => handleUpdateStatus(res.id, 'approved')}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-500" onClick={() => handleUpdateStatus(res.id, 'rejected')}>
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {res.status === 'approved' && (
                          <Button size="sm" variant="ghost" className="h-8 text-primary hover:bg-primary/10 hover:text-primary text-xs" onClick={() => handleUpdateStatus(res.id, 'delivering')}>
                            <Truck className="h-3 w-3 mr-1" /> Ship
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="inventory">
            <div className="flex justify-end mb-4">
              <Dialog open={isAddCarOpen} onOpenChange={setIsAddCarOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" /> Add Vehicle
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 max-w-2xl text-foreground">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Add New Vehicle</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddCar} className="grid grid-cols-2 gap-4 mt-4">
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground uppercase">Make</label>
                      <Input required value={newCar.make} onChange={e => setNewCar({...newCar, make: e.target.value})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground uppercase">Model</label>
                      <Input required value={newCar.model} onChange={e => setNewCar({...newCar, model: e.target.value})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground uppercase">Year</label>
                      <Input required type="number" value={newCar.year} onChange={e => setNewCar({...newCar, year: parseInt(e.target.value)})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground uppercase">Price / Day</label>
                      <Input required type="number" value={newCar.pricePerDay} onChange={e => setNewCar({...newCar, pricePerDay: parseInt(e.target.value)})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground uppercase">Fuel Type</label>
                      <Select value={newCar.fuelType} onValueChange={v => setNewCar({...newCar, fuelType: v})}>
                        <SelectTrigger className="bg-black/50 border-white/10"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="petrol">Petrol</SelectItem><SelectItem value="electric">Electric</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground uppercase">0-100 km/h (e.g. 3.0s)</label>
                      <Input required value={newCar.acceleration} onChange={e => setNewCar({...newCar, acceleration: e.target.value})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <label className="text-xs text-muted-foreground uppercase">Image URL</label>
                      <Input required value={newCar.imageUrl} onChange={e => setNewCar({...newCar, imageUrl: e.target.value})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <label className="text-xs text-muted-foreground uppercase">Description</label>
                      <Textarea required value={newCar.description} onChange={e => setNewCar({...newCar, description: e.target.value})} className="bg-black/50 border-white/10" />
                    </div>
                    <div className="flex items-center space-x-2 pt-4">
                      <Checkbox id="featured" checked={newCar.featured} onCheckedChange={(c) => setNewCar({...newCar, featured: c as boolean})} />
                      <label htmlFor="featured" className="text-sm">Feature on homepage</label>
                    </div>
                    <div className="col-span-2 mt-4 flex justify-end">
                      <Button type="submit" disabled={createCar.isPending} className="bg-primary text-black">Save Vehicle</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="bg-card/40 border border-white/10 rounded-xl overflow-hidden">
              <Table>
                <TableHeader className="bg-black/40">
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="w-16">Img</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Price/Day</TableHead>
                    <TableHead>Available</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCars ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : cars?.map((car) => (
                    <TableRow key={car.id} className="border-white/5 border-b">
                      <TableCell><img src={car.imageUrl} className="w-12 h-8 object-cover rounded" alt="car" /></TableCell>
                      <TableCell className="font-medium">{car.make} {car.model}</TableCell>
                      <TableCell className="text-primary font-bold">${car.pricePerDay}</TableCell>
                      <TableCell>
                        <Checkbox 
                          checked={car.available} 
                          onCheckedChange={() => handleToggleAvailable(car.id, car.available)} 
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDeleteCar(car.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
