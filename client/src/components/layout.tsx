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
        relative flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-300 overflow-hidden group
        ${active
          ? 'text-slate-900 bg-slate-100'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
      `}
    >
      {active && (
        <motion.div
          layoutId="nav-bg"
          className="absolute inset-0 bg-slate-100 -z-10 rounded-lg"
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
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-xl shadow-sm transition-all duration-300">
              Q
            </div>
            <div className="flex flex-col -space-y-1 transition-transform duration-300">
              <span className="font-bold text-xl tracking-tight text-slate-900">Question<span className="text-primary">AI</span></span>
              <div className="flex items-center gap-1.5 opacity-60">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">SaaS Pack</span>
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-2">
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
                <Link href="/pricing" className="px-4 py-2 rounded-lg bg-primary text-white font-semibold text-sm shadow-sm hover:bg-primary/90 transition-all flex items-center gap-2">
                  <Zap className="w-4 h-4 fill-white" />
                  {user.credits} Credits
                </Link>
                <div className="w-px h-6 bg-slate-200 mx-2" />
                <Button variant="ghost" size="sm" className="rounded-lg hover:text-red-600 hover:bg-red-50 font-semibold transition-all" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Exit
                </Button>
              </>
            ) : (
              <>
                <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard}>Pricing</NavLink>
                <Button size="sm" className="ml-2 rounded-lg shadow-sm font-semibold h-9 px-6 bg-slate-900 text-white hover:bg-slate-800" onClick={() => setLocation("/auth")}>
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
              className="md:hidden absolute top-20 left-4 right-4 bg-white rounded-2xl p-6 flex flex-col gap-4 z-50 border border-slate-200 shadow-2xl"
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
                  <Button variant="ghost" className="justify-start text-destructive rounded-lg mt-2" onClick={() => logout()}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <NavLink href="/features" active={location === "/features"} onClick={() => setIsMobileMenuOpen(false)}>Features</NavLink>
                  <NavLink href="/how-it-works" active={location === "/how-it-works"} onClick={() => setIsMobileMenuOpen(false)}>Process</NavLink>
                  <NavLink href="/pricing" active={location === "/pricing"} icon={CreditCard} onClick={() => setIsMobileMenuOpen(false)}>Pricing</NavLink>
                  <Button className="w-full h-12 rounded-lg shadow-sm text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800" onClick={() => { setLocation("/auth"); setIsMobileMenuOpen(false); }}>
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
      <footer className="border-t border-slate-200 bg-white py-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-slate-100" />
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">
                Q
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">Question<span className="text-primary text-xl">AI</span></span>
            </div>
            <p className="text-slate-500 font-medium text-sm leading-relaxed">
              Empowering teachers with high-accuracy OCR and automated board-aligned formatting.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"><Github className="w-4 h-4" /></a>
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"><Linkedin className="w-4 h-4" /></a>
            </div>
          </div>

          <div className="space-y-4">
            <h5 className="font-semibold text-sm text-slate-900">Solutions</h5>
            <ul className="space-y-3 text-slate-500 font-medium text-sm">
              <li><Link href="/create" className="hover:text-primary transition-colors">Paper Generator</Link></li>
              <li><Link href="/create" className="hover:text-primary transition-colors">OCR Scanner</Link></li>
              <li><Link href="/#how-it-works" className="hover:text-primary transition-colors">How it Works</Link></li>
              <li><Link href="/pricing" className="hover:text-primary transition-colors">Pricing Plans</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h5 className="font-semibold text-sm text-slate-900">Company</h5>
            <ul className="space-y-3 text-slate-500 font-medium text-sm">
              <li><Link href="/" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/" className="hover:text-primary transition-colors">Success Stories</Link></li>
              <li><Link href="/" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="/" className="hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h5 className="font-bold text-xs uppercase tracking-wider text-slate-900">Newsletter</h5>
            <p className="text-slate-500 text-xs font-normal leading-relaxed">Join 2,000+ teachers for Sunday productivity tips.</p>
            <div className="flex gap-2">
              <input className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs w-full outline-none focus:border-slate-300 transition-colors text-slate-900" placeholder="email@school.edu" />
              <Button variant="default" size="icon" className="rounded-lg shrink-0 bg-slate-900 hover:bg-slate-800 text-white"><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-10 mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400 font-medium">
            &copy; {new Date().getFullYear()} QuestionAI • Made for Excellence
          </p>
          <div className="flex gap-6 text-xs font-medium text-slate-400">
            <a href="#" className="hover:text-slate-600 cursor-pointer transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-600 cursor-pointer transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
