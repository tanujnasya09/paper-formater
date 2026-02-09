import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  FileText, 
  CreditCard, 
  LogOut, 
  PlusCircle, 
  User,
  Menu,
  X
} from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavLink = ({ href, icon: Icon, children, active }: any) => (
    <Link href={href} className={`
      flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors
      ${active 
        ? 'bg-primary/10 text-primary' 
        : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
    `}>
      <Icon className="w-5 h-5" />
      {children}
    </Link>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col font-body">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold font-display text-xl">
              Q
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Question<span className="text-primary">AI</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {user ? (
              <>
                <NavLink href="/" active={location === "/"} icon={FileText}>My Papers</NavLink>
                <NavLink href="/create" active={location === "/create"} icon={PlusCircle}>New Paper</NavLink>
                <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard}>
                  Credits: {user.credits}
                </NavLink>
                <Button variant="ghost" size="sm" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Button onClick={() => window.location.href = "/api/login"}>
                Teacher Login
              </Button>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && user && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-16 left-0 right-0 bg-background border-b shadow-lg p-4 flex flex-col gap-2 z-40"
          >
             <NavLink href="/" active={location === "/"} icon={FileText}>My Papers</NavLink>
             <NavLink href="/create" active={location === "/create"} icon={PlusCircle}>New Paper</NavLink>
             <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard}>
                Credits: {user.credits}
             </NavLink>
             <Button variant="ghost" className="justify-start text-destructive" onClick={() => logout()}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
             </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
