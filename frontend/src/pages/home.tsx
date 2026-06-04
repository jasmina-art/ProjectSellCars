import { useListFeaturedCars, useGetCarStats } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Fuel, Gauge, ArrowRight, Car, Clock, Globe } from "lucide-react";
import heroCarUrl from "@/assets/hero-car.png";

export default function Home() {
  const { data: featuredCars, isLoading: loadingCars } = useListFeaturedCars();
  const { data: stats } = useGetCarStats();
  const { data: aboutData } = useQuery({
    queryKey: ['about-us'],
    queryFn: async () => {
      const res = await fetch('/api/about');
      return res.json();
    }
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroCarUrl} 
            alt="Luxury Car in Studio" 
            className="w-full h-full object-cover object-center opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white mb-6 tracking-tight"
          >
            DRIVE <span className="text-primary italic">PERFECTION</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto font-light tracking-wide"
          >
            Experience the world's most exclusive automotive masterpieces. 
            Curated for those who demand nothing but the absolute best.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          >
            <Link href="/cars">
              <Button size="lg" className="h-14 px-10 rounded-none bg-primary text-black hover:bg-primary/90 text-sm tracking-[0.2em] uppercase font-bold group">
                Explore the Fleet
                <ArrowRight className="ml-3 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-32 bg-black text-[#D4AF37] relative z-20 border-t border-white/5">
        <div className="container mx-auto px-4 max-w-5xl text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-serif font-bold tracking-widest mb-12 uppercase"
          >
            The Aura Story
          </motion.h2>
          
          <motion.h3
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.5, delay: 0.2 }}
            className="text-2xl md:text-4xl font-light tracking-wide mb-16"
          >
            EXCELLENCE REDEFINED
          </motion.h3>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl font-light leading-relaxed mb-20 text-[#D4AF37]/80 max-w-3xl mx-auto"
          >
            {aboutData?.description || "We provide the world's most exclusive automotive masterpieces, focused on elite clients who demand perfection."}
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex flex-col items-center gap-4"
            >
              <Car className="w-12 h-12 text-[#D4AF37]" strokeWidth={1.5} />
              <h4 className="text-xl font-serif tracking-wider uppercase">Premium Fleet</h4>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="flex flex-col items-center gap-4"
            >
              <Clock className="w-12 h-12 text-[#D4AF37]" strokeWidth={1.5} />
              <h4 className="text-xl font-serif tracking-wider uppercase">24/7 Concierge</h4>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-col items-center gap-4"
            >
              <Globe className="w-12 h-12 text-[#D4AF37]" strokeWidth={1.5} />
              <h4 className="text-xl font-serif tracking-wider uppercase">Global Delivery</h4>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      {stats && (
        <section className="border-y border-white/5 bg-black/50 py-12 backdrop-blur-sm relative z-20 -mt-10 mx-4 md:mx-12 rounded-xl">
          <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center space-y-2">
              <p className="text-4xl font-serif text-primary">{stats.total}</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Total Vehicles</p>
            </div>
            <div className="text-center space-y-2">
              <p className="text-4xl font-serif text-primary">{stats.available}</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Available Now</p>
            </div>
            <div className="text-center space-y-2">
              <p className="text-4xl font-serif text-primary">{stats.fuelBreakdown?.electric || 0}</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Electric Models</p>
            </div>
            <div className="text-center space-y-2">
              <p className="text-4xl font-serif text-primary">24/7</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Concierge Service</p>
            </div>
          </div>
        </section>
      )}

      {/* Featured Cars */}
      <section className="py-24 container mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight">FEATURED <span className="text-primary italic">MODELS</span></h2>
          <div className="w-12 h-1 bg-primary"></div>
        </div>

        {loadingCars ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-[400px] bg-white/5 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCars?.map((car, index) => (
              <motion.div
                key={car.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Link href={`/cars/${car.id}`}>
                  <Card className="bg-card border-white/5 overflow-hidden group cursor-pointer h-full hover:border-primary/30 transition-colors duration-500 rounded-xl">
                    <div className="relative h-64 overflow-hidden">
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
                      <img 
                        src={car.imageUrl} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-4 right-4 z-20 bg-black/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-primary/20">
                        <p className="text-sm font-bold text-primary">${car.pricePerDay}<span className="text-xs text-muted-foreground font-normal">/day</span></p>
                      </div>
                    </div>
                    <CardContent className="p-6 relative">
                      <h3 className="text-2xl font-serif font-bold mb-1 group-hover:text-primary transition-colors">{car.make}</h3>
                      <p className="text-lg text-muted-foreground mb-6 font-light">{car.model}</p>
                      
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Fuel className="h-4 w-4 text-primary" />
                          <span className="capitalize">{car.fuelType}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Gauge className="h-4 w-4 text-primary" />
                          <span>{car.acceleration}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
        
        <div className="mt-16 text-center">
          <Link href="/cars">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-black uppercase tracking-widest text-xs px-8 py-6 rounded-none">
              View Full Inventory
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
