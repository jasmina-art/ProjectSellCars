import { Link, useLocation } from "wouter";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "./ui/button";
import { LogOut, User, Menu } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";

export function Navbar() {
  const [location] = useLocation();
  const { user, isAdmin, loading } = useFirebaseAuth();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-50 rounded-full border border-white/10 bg-black/40 backdrop-blur-md px-6 py-4 flex items-center justify-between shadow-2xl">
      <div className="flex items-center gap-8">
        <Link href="/">
          <span className="text-xl font-bold font-serif tracking-widest text-primary cursor-pointer transition-opacity hover:opacity-80">
            AURA
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-6">
          <Link href="/" className={`text-sm font-medium uppercase tracking-widest transition-colors hover:text-primary ${location === "/" ? "text-primary" : "text-muted-foreground"}`}>
            Home
          </Link>
          <a href="/#about" className="text-sm font-medium uppercase tracking-widest transition-colors text-muted-foreground hover:text-primary">
            About
          </a>
          <Link href="/cars" className={`text-sm font-medium uppercase tracking-widest transition-colors hover:text-primary ${location === "/cars" ? "text-primary" : "text-muted-foreground"}`}>
            Fleet
          </Link>
          {isAdmin && (
            <Link href="/admin" className={`text-sm font-medium uppercase tracking-widest transition-colors hover:text-primary ${location.startsWith("/admin") ? "text-primary" : "text-muted-foreground"}`}>
              Admin
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {!loading && (
          <>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 w-10 rounded-full p-0">
                    <Avatar className="h-10 w-10 border border-primary/20">
                      <AvatarFallback className="bg-transparent text-primary">
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card/90 backdrop-blur-xl border-white/10">
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/profile" className="w-full flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center gap-4">
                <Link href="/login">
                  <Button variant="ghost" className="text-sm font-medium uppercase tracking-widest text-muted-foreground hover:text-primary">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="text-sm font-medium uppercase tracking-widest bg-primary text-black hover:bg-primary/90">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
