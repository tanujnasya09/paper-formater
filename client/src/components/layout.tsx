import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  FileText,
  CreditCard,
  LogOut,
  PlusCircle,
  User,
  Menu,
  X,
  Zap,
  Github,
  Twitter,
  Linkedin,
  ChevronRight
} from "lucide-react";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";

export function Layout({ children, fullBleed = false }: { children: React.ReactNode, fullBleed?: boolean }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const headerBg = useTransform(scrollY, [0, 50], ["rgba(255, 255, 255, 0)", "rgba(255, 255, 255, 0.8)"]);
  const headerBlur = useTransform(scrollY, [0, 50], ["0px", "20px"]);
  const headerBorder = useTransform(scrollY, [0, 50], ["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.05)"]);
  const headerScale = useTransform(scrollY, [0, 100], [1, 0.98]);

  const NavLink = ({ href, icon: Icon, children, active, onClick }: { href: string; icon?: any; children: React.ReactNode; active?: boolean; onClick?: () => void }) => (
    <Link
      href={href}
      onClick={onClick}
      className={`
        relative flex items-center gap-2 px-5 py-2.5 rounded-full font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-500 overflow-hidden group
        ${active
          ? 'text-primary'
          : 'text-[#464646]/60 hover:text-[#464646] hover:bg-black/5'}
      `}
    >
      {active && (
        <motion.div
          layoutId="nav-bg"
          className="absolute inset-0 bg-primary/10 -z-10 rounded-full"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
      {Icon && <Icon className={`w-3.5 h-3.5 ${active ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'}`} />}
      {children}
    </Link>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col font-body selection:bg-primary/20 overflow-x-hidden relative">
      <div className="bg-noise" />

      {/* Header */}
      <motion.header
        style={{
          backgroundColor: headerBg,
          backdropFilter: `blur(${headerBlur})`,
          borderBottomColor: headerBorder,
          scale: headerScale
        }}
        className="sticky top-0 z-[100] w-full border-b transition-all duration-500"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 md:h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-[1.25rem] bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center text-white font-black font-display text-2xl shadow-2xl shadow-primary/20 group-hover:shadow-primary/50 group-hover:rotate-6 transition-all duration-500">
              Q
            </div>
            <div className="flex flex-col -space-y-1 group-hover:translate-x-1 transition-transform duration-500">
              <span className="font-display font-black text-2xl tracking-tighter leading-none">Question<span className="text-primary">AI</span></span>
              <div className="flex items-center gap-1.5 opacity-60">
                <div className="w-1 h-1 rounded-full bg-primary" />
                <span className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">SaaS Pack</span>
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-2 bg-muted/10 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm">
            {!user && (
              <>
                <NavLink href="/features" active={location === "/features"}>Features</NavLink>
                <NavLink href="/how-it-works" active={location === "/how-it-works"}>Process</NavLink>
              </>
            )}
            {user ? (
              <>
                <NavLink href="/dashboard" active={location === "/dashboard"} icon={FileText}>Papers</NavLink>
                <NavLink href="/create" active={location === "/create"} icon={PlusCircle}>New Build</NavLink>
                <Link href="/pricing" className="px-5 py-2.5 rounded-2xl bg-primary text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-0.5 flex items-center gap-2">
                  <Zap className="w-4 h-4 fill-white" />
                  {user.credits} Credits
                </Link>
                <div className="w-px h-6 bg-border mx-2" />
                <Button variant="ghost" size="sm" className="rounded-2xl hover:text-destructive hover:bg-destructive/5 font-bold transition-all" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Exit
                </Button>
              </>
            ) : (
              <>
                <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard}>Pricing</NavLink>
                <Button size="lg" className="ml-4 rounded-2xl shadow-2xl shadow-primary/30 font-black h-12 px-8" onClick={() => setLocation("/auth")}>
                  Sign up
                </Button>
              </>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-xl hover:bg-muted transition-colors text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </motion.header>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="md:hidden absolute top-20 left-4 right-4 glass-card rounded-3xl p-6 flex flex-col gap-4 z-50 border shadow-2xl"
            >
              {user ? (
                <>
                  <div className="flex items-center gap-4 px-2 pb-4 border-b">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold">{user.firstName || 'Teacher'}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <NavLink href="/dashboard" active={location === "/dashboard"} icon={FileText}>My Papers</NavLink>
                  <NavLink href="/create" active={location === "/create"} icon={PlusCircle}>New Paper</NavLink>
                  <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard}>
                    Pricing & Credits ({user.credits})
                  </NavLink>
                  <Button variant="ghost" className="justify-start text-destructive rounded-xl mt-2" onClick={() => logout()}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <NavLink href="/features" active={location === "/features"} onClick={() => setIsMobileMenuOpen(false)}>Features</NavLink>
                  <NavLink href="/how-it-works" active={location === "/how-it-works"} onClick={() => setIsMobileMenuOpen(false)}>Process</NavLink>
                  <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard} onClick={() => setIsMobileMenuOpen(false)}>Pricing</NavLink>
                  <Button className="w-full h-12 rounded-2xl shadow-lg shadow-primary/25 text-lg font-bold" onClick={() => { setLocation("/auth"); setIsMobileMenuOpen(false); }}>
                    Teacher Login
                  </Button>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={`flex-1 w-full ${fullBleed ? '' : 'max-w-7xl mx-auto px-4 py-8 md:py-12'}`}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full h-full"
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-[#FCFCFC] py-24 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-1 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black font-display text-xl">
                Q
              </div>
              <span className="font-display font-black text-2xl tracking-tighter text-[#464646]">Question<span className="text-primary text-xl">AI</span></span>
            </div>
            <p className="text-[#464646]/60 font-medium text-lg leading-relaxed">
              Empowering teachers with high-accuracy OCR and automated board-aligned formatting.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center text-[#464646]/60 hover:bg-primary/20 hover:text-primary transition-colors cursor-pointer"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center text-[#464646]/60 hover:bg-primary/20 hover:text-primary transition-colors cursor-pointer"><Github className="w-5 h-5" /></a>
              <a href="#" className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center text-[#464646]/60 hover:bg-primary/20 hover:text-primary transition-colors cursor-pointer"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          <div className="space-y-6">
            <h5 className="font-black font-display uppercase tracking-widest text-xs text-[#464646]">Solutions</h5>
            <ul className="space-y-4 text-[#464646]/60 font-medium">
              <li><Link href="/create" className="hover:text-primary transition-colors">Paper Generator</Link></li>
              <li><Link href="/create" className="hover:text-primary transition-colors">OCR Scanner</Link></li>
              <li><Link href="/#how-it-works" className="hover:text-primary transition-colors">How it Works</Link></li>
              <li><Link href="/pricing" className="hover:text-primary transition-colors">Pricing Plans</Link></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h5 className="font-black font-display uppercase tracking-widest text-xs text-[#464646]">Company</h5>
            <ul className="space-y-4 text-[#464646]/60 font-medium">
              <li><Link href="/" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/" className="hover:text-primary transition-colors">Success Stories</Link></li>
              <li><Link href="/" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="/" className="hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h5 className="font-black font-display uppercase tracking-widest text-xs text-[#464646]">Newsletter</h5>
            <p className="text-[#464646]/60 text-sm font-medium leading-relaxed">Join 2,000+ teachers for Sunday productivity tips.</p>
            <div className="flex gap-2">
              <input className="bg-white border border-border/40 rounded-xl px-4 py-2 text-sm w-full outline-none focus:border-primary/50 transition-colors text-[#464646]" placeholder="email@school.edu" />
              <Button variant="default" size="icon" className="rounded-xl shrink-0 bg-primary hover:bg-primary/90"><ChevronRight className="w-4 h-4 text-white" /></Button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-10 mt-20 pt-10 border-t border-border/20 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] text-[#464646]/40 font-black uppercase tracking-[0.2em]">
            &copy; {new Date().getFullYear()} QuestionAI • Made for Excellence
          </p>
          <div className="flex gap-8 text-[10px] font-black text-[#464646]/40 uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-primary cursor-pointer transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary cursor-pointer transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
