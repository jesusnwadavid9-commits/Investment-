import { motion } from "motion/react";
import { Zap, Shield, BarChart3, Globe, Cpu, Headphones } from "lucide-react";

const features = [
  {
    icon: <Zap className="text-brand-blue" />,
    title: "Instant Execution",
    description: "Our high-speed algorithms execute trades in milliseconds, capturing the best price before it moves.",
  },
  {
    icon: <Cpu className="text-brand-blue" />,
    title: "AI Analysis",
    description: "Smart AI scanning of 100+ indicators across multiple timeframes to find high-probability signals.",
  },
  {
    icon: <Shield className="text-brand-blue" />,
    title: "Bank-Grade Security",
    description: "Multi-layer encryption and secure API management ensures your funds and data are always protected.",
  },
  {
    icon: <BarChart3 className="text-brand-blue" />,
    title: "Portfolio Tracker",
    description: "Detailed analytics and performance reports to monitor your trading progress in real-time.",
  },
  {
    icon: <Globe className="text-brand-blue" />,
    title: "Global Reach",
    description: "Access markets worldwide with support for 200+ cryptocurrencies across major exchanges.",
  },
  {
    icon: <Headphones className="text-brand-blue" />,
    title: "24/7 Support",
    description: "Our dedicated support team is available around the clock to assist you with any questions.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-brand-blue text-sm font-bold uppercase tracking-[0.2em] mb-4">Powerful Features</h2>
            <h3 className="text-4xl lg:text-5xl font-bold mb-6">Revolutionize Your <span className="text-gradient">Trading Experience</span></h3>
            <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Unlock the full potential of your crypto investments with our suite of 
              cutting-edge AI tools designed for both beginners and pros.
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="glass rounded-3xl p-8 group hover:border-brand-blue/30 transition-all hover:translate-y-[-5px]"
            >
              <div className="w-14 h-14 bg-brand-blue/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h4 className="text-xl font-bold mb-3">{feature.title}</h4>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
