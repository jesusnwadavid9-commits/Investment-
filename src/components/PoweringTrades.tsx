import { motion } from "motion/react";

export default function PoweringTrades() {
  return (
    <section className="py-24 relative overflow-hidden bg-black">
      <div className="max-w-7xl mx-auto px-6 text-center">
        {/* Heading */}
        <div className="mb-16">
          <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">Powering Thousands Trades</h2>
          <p className="text-gray-400 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
            Join a growing community of traders using our platform to analyze markets, manage assets, and trade with confidence.
          </p>
        </div>

        {/* Hero Number & Globe Section */}
        <div className="relative py-20">
          <div className="relative z-20">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-[8rem] md:text-[12rem] font-bold text-brand-blue leading-none tracking-tighter opacity-80 blur-[2px] select-none"
            >
              62,000+
            </motion.div>
            
            {/* Trusted Badge */}
            <motion.div 
              initial={{ opacity: 0, x: -20, rotate: -12 }}
              whileInView={{ opacity: 1, x: 0, rotate: -12 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-black px-8 py-3 rounded-full font-bold text-lg md:text-xl shadow-2xl z-30 transform -rotate-12 border-4 border-black whitespace-nowrap"
            >
              Trusted by Traders Worldwide
            </motion.div>
          </div>

          {/* Globe/3D Asset - Using a stylized SVG or decorative circles to mimic the 3D depth */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] -z-10 opacity-30">
            <img 
              src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop" 
              alt="World Globe" 
              className="w-full h-full object-contain rounded-full mask-gradient"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-20 relative z-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center"
          >
            <div className="text-4xl md:text-5xl font-bold text-white mb-4">
              500K<span className="text-brand-blue">+</span>
            </div>
            <div className="text-gray-400 font-medium uppercase tracking-widest text-sm">Active Traders</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center"
          >
            <div className="text-4xl md:text-5xl font-bold text-white mb-4">
              120<span className="text-brand-blue">+</span>
            </div>
            <div className="text-gray-400 font-medium uppercase tracking-widest text-sm">Supported Cryptocurrencies</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center"
          >
            <div className="text-4xl md:text-5xl font-bold text-white mb-4">
              2M<span className="text-brand-blue">+</span>
            </div>
            <div className="text-gray-400 font-medium uppercase tracking-widest text-sm">Daily Trades</div>
          </motion.div>
        </div>
      </div>

      {/* Decorative Gradients */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-blue/10 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-blue/5 rounded-full blur-[120px] -z-10" />
    </section>
  );
}
