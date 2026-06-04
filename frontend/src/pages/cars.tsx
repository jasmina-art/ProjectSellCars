import { useState } from "react";
import { useListCars } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Fuel, Gauge, Search, SlidersHorizontal } from "lucide-react";

export default function Cars() {
  const [fuelType, setFuelType] = useState<string>("");
  const [priceRange, setPriceRange] = useState<string>("");
  
  const { data: cars, isLoading } = useListCars({ 
    fuelType: fuelType === "all" ? undefined : fuelType,
    maxPrice: priceRange ? parseInt(priceRange) : undefined 
  });

  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight mb-4">THE <span className="text-primary italic">COLLECTION</span></h1>
            <p className="text-muted-foreground font-light max-w-lg">Discover our curated selection of the world's most prestigious vehicles, ready for your next journey.</p>
          </div>
          
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search models..." 
                className="pl-9 w-full sm:w-[250px] bg-card/50 border-white/10 focus-visible:ring-primary/50"
              />
            </div>
            
            <Select value={fuelType} onValueChange={setFuelType}>
              <SelectTrigger className="w-full sm:w-[150px] bg-card/50 border-white/10">
                <SelectValue placeholder="Fuel Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="petrol">Petrol</SelectItem>
                <SelectItem value="electric">Electric</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="diesel">Diesel</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger className="w-full sm:w-[150px] bg-card/50 border-white/10">
                <SelectValue placeholder="Max Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="500">Up to $500/day</SelectItem>
                <SelectItem value="1000">Up to $1000/day</SelectItem>
                <SelectItem value="2000">Up to $2000/day</SelectItem>
                <SelectItem value="5000">Up to $5000/day</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-[380px] bg-white/5 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cars?.map((car, index) => (
              <motion.div
                key={car.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
              >
                <Link href={`/cars/${car.id}`}>
                  <Card className="bg-card border-white/5 overflow-hidden group cursor-pointer h-full hover:border-primary/30 transition-colors duration-500 rounded-xl">
                    <div className="relative h-56 overflow-hidden">
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
                      <img 
                        src={car.imageUrl} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-4 right-4 z-20 bg-black/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-primary/20">
                        <p className="text-sm font-bold text-primary">${car.pricePerDay}<span className="text-[10px] text-muted-foreground font-normal">/d</span></p>
                      </div>
                      {!car.available && (
                         <div className="absolute top-4 left-4 z-20 bg-destructive/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                           <p className="text-xs font-bold text-white uppercase tracking-wider">Reserved</p>
                         </div>
                      )}
                    </div>
                    <CardContent className="p-5 relative">
                      <h3 className="text-xl font-serif font-bold mb-1 group-hover:text-primary transition-colors line-clamp-1">{car.make}</h3>
                      <p className="text-sm text-muted-foreground mb-5 font-light line-clamp-1">{car.model}</p>
                      
                      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <Fuel className="h-3.5 w-3.5 text-primary" />
                          <span className="capitalize">{car.fuelType}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <Gauge className="h-3.5 w-3.5 text-primary" />
                          <span>{car.acceleration}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
            
            {cars?.length === 0 && (
              <div className="col-span-full py-20 text-center text-muted-foreground">
                <SlidersHorizontal className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p className="text-lg">No vehicles match your current filters.</p>
                <Button variant="link" onClick={() => { setFuelType("all"); setPriceRange(""); }} className="text-primary mt-2">Clear Filters</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
