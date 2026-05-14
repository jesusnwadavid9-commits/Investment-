import { motion } from "motion/react";

const steps = [
  {
    title: "Trade",
    description: "Start buying and selling cryptocurrencies, and explore.",
    image: "https://cryptologos.cc/logos/bitcoin-btc-logo.png",
    gradient: "from-brand-blue/20 to-transparent",
  },
  {
    title: "Deposit / Buy Crypto",
    description: "Fund your cryptocurrency account to begin trading.",
    image: "https://cryptologos.cc/logos/solana-sol-logo.png",
    gradient: "from-purple-500/10 to-transparent",
  },
  {
    title: "Verified Your Account",
    description: "Start trading to get up to $500 in Mystery Box prizes!",
    image: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
    gradient: "from-orange-500/10 to-transparent",
  },
  {
    title: "Sign Up On AITrade",
    description: "Start trading to get up to $500 in Mystery Box prizes!",
    image: "https://cryptologos.cc/logos/tether-usdt-logo.png",
    gradient: "from-brand-blue/10 to-transparent",
  }
];

export default function HowToInvest() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">How to Invest ?</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            A powerful trading platform with real-time insights
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {/* Main Showcase Box */}
          <div className="aspect-[16/9] glass rounded-[3rem] overflow-hidden relative mb-12 group">
             <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/20 via-transparent to-purple-500/10 opacity-50" />
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[85%] h-[70%] border border-white/10 rounded-[2rem] transform -rotate-12 translate-x-8 translate-y-4 bg-white/5 backdrop-blur-sm" />
                <div className="w-[85%] h-[70%] border border-white/20 rounded-[2rem] transform rotate-6 -translate-x-8 -translate-y-4 bg-brand-blue/5 backdrop-blur-md relative z-10 overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-tr from-brand-blue/40 to-transparent opacity-30" />
                </div>
             </div>
          </div>

          {steps.map((step, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`relative group glass rounded-[2.5rem] p-8 md:p-12 flex items-center justify-between overflow-hidden border border-white/5 hover:border-white/10 transition-all`}
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-r ${step.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className="relative z-10 flex-1 pr-6">
                <h3 className="text-2xl font-bold mb-4 tracking-tight">{step.title}</h3>
                <p className="text-gray-400 font-medium text-lg leading-relaxed max-w-md">
                  {step.description}
                </p>
              </div>

              <div className="relative z-10 w-24 h-24 md:w-32 md:h-32 flex-shrink-0">
                <div className="absolute inset-0 bg-white/5 blur-2xl rounded-full scale-150 group-hover:bg-white/10 transition-colors" />
                <img 
                  src={step.image} 
                  alt={step.title} 
                  className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_20px_rgba(255,255,255,0.1)] group-hover:scale-110 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Background Decorative Element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-brand-blue/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px]" />
      </div>
    </section>
  );
}
