import { motion } from "motion/react";
import { Twitter, Instagram, Github, Youtube, ArrowRight } from "lucide-react";
import { useSystemConfig } from "./SystemConfigContext";

export default function Footer() {
  const { configs } = useSystemConfig();
  return (
    <footer className="pt-24 pb-12 border-t border-white/5 relative overflow-hidden">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[300px] bg-brand-blue/5 rounded-full blur-[120px] -z-10" />
      
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center glow-blue">
                <span className="text-white font-bold text-lg">{configs.siteName.charAt(0)}</span>
              </div>
              <span className="text-xl font-bold tracking-tight">
                {configs.siteName.split(' ')[0]}<span className="text-brand-blue">{configs.siteName.split(' ').slice(1).join(' ').toUpperCase()}</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              The world's most advanced AI crypto trading platform. Secure, automated, and powerful enough for institutional traders.
            </p>
            <div className="flex gap-4">
              {[Twitter, Github, Instagram, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 glass rounded-full flex items-center justify-center text-gray-400 hover:text-brand-blue hover:border-brand-blue/30 transition-all">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-brand-blue">Product</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">AI Strategies</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Marketplace</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Portfolio</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Risk Management</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-brand-blue">Company</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-brand-blue">Newsletter</h4>
            <p className="text-gray-400 text-xs mb-4">Stay updated with the latest AI trading insights.</p>
            <div className="relative">
              <input 
                type="email" 
                placeholder="Email Address" 
                className="w-full glass bg-white/5 border-white/10 rounded-full py-3 px-5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-blue transition-all"
              />
              <button className="absolute right-1 top-1 w-10 h-10 bg-brand-blue rounded-full flex items-center justify-center text-white hover:scale-105 transition-transform">
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:row items-center justify-between gap-4 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
          <p>© {new Date().getFullYear()} {configs.siteName.toUpperCase()}. All Rights Reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-brand-blue transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-brand-blue transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-brand-blue transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
