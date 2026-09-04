import { motion } from "motion/react";
import { Menu, X, ArrowRight, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { useSystemConfig } from "./SystemConfigContext";

interface NavbarProps {
  onAuthClick: () => void;
  user?: any;
}

export default function Navbar({ onAuthClick, user }: NavbarProps) {
  const { configs } = useSystemConfig();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#" },
    { name: "Features", href: "#features" },
    { name: "Dashboard", href: user && user.emailVerified ? "#/dashboard" : "#dashboard" },
    { name: "Testimonials", href: "#testimonials" },
    { name: "FAQ", href: "#faq" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-black/95 backdrop-blur-2xl py-4 border-b border-white/5 shadow-2xl" : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="relative">
            <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center glow-blue transform group-hover:rotate-6 transition-transform">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
                <path d="M4 20L4 14M9 20L9 10M14 20L14 12M19 20L19 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
          </div>
          <span className="text-2xl font-bold tracking-tight">
            {configs.siteName.split(' ')[0]}
            <span className="text-brand-blue">{configs.siteName.split(' ').slice(1).join(' ')}</span>
          </span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-gray-400 hover:text-white transition-colors text-sm font-medium"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Action Button */}
        <div className="hidden md:block">
          {user && user.emailVerified ? (
            <button 
              onClick={() => {
                window.location.href = "/#/dashboard";
              }}
              className="bg-brand-blue hover:bg-brand-blue/90 text-white px-6 py-2.5 rounded-full font-medium transition-all transform hover:scale-105 flex items-center gap-2 cursor-pointer shadow-lg shadow-brand-blue/20"
            >
              <LayoutDashboard size={16} />
              Go to Dashboard
              <ArrowRight size={16} />
            </button>
          ) : configs.userRegistration ? (
            <button 
              onClick={onAuthClick}
              className="bg-brand-blue hover:bg-brand-blue/90 text-white px-6 py-2.5 rounded-full font-medium transition-all transform hover:scale-105 flex items-center gap-2 cursor-pointer"
            >
              Get Started
              <ArrowRight size={16} />
            </button>
          ) : null}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-white"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 right-0 bg-[#0c0d10] border-t border-white/10 p-10 flex flex-col gap-8 md:hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] min-h-[50vh]"
        >
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-gray-400 hover:text-white text-lg font-medium"
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </a>
          ))}
          {user && user.emailVerified ? (
            <button 
              onClick={() => {
                setIsOpen(false);
                window.location.href = "/#/dashboard";
              }}
              className="bg-brand-blue text-white px-6 py-3 rounded-full font-medium mt-2 flex items-center justify-center gap-2 shadow-lg shadow-brand-blue/20 cursor-pointer"
            >
              <LayoutDashboard size={18} />
              Go to Dashboard
              <ArrowRight size={18} />
            </button>
          ) : configs.userRegistration ? (
            <button 
              onClick={() => {
                setIsOpen(false);
                onAuthClick();
              }}
              className="bg-brand-blue text-white px-6 py-3 rounded-full font-medium mt-2 cursor-pointer"
            >
              Get Started
            </button>
          ) : null}
        </motion.div>
      )}
    </nav>
  );
}
