import { motion } from "motion/react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Alex Thompson",
    role: "Professional Trader",
    content: "The AI strategies provided by AITrade have completely transformed my portfolio. The risk management is top-notch.",
    avatar: "https://i.pravatar.cc/150?u=alex",
    rating: 5
  },
  {
    name: "Sarah Chen",
    role: "Crypto Investor",
    content: "I was skeptical about automated trading, but AITrade proved me wrong. It's consistent and extremely easy to set up.",
    avatar: "https://i.pravatar.cc/150?u=sarah",
    rating: 5
  },
  {
    name: "Michael Ross",
    role: "Full-time Dev",
    content: "The API integration is seamless and the dashboard is beautiful. Best trading interface I've used in years.",
    avatar: "https://i.pravatar.cc/150?u=michael",
    rating: 4
  }
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-brand-blue text-sm font-bold uppercase tracking-[0.2em] mb-4">Testimonials</h2>
            <h3 className="text-4xl lg:text-5xl font-bold mb-6">What Our <span className="text-gradient">Users Say</span></h3>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="glass p-8 rounded-[2rem] relative group hover:border-brand-blue/30 transition-all"
            >
              <div className="absolute top-6 right-8 text-brand-blue/20 group-hover:text-brand-blue/40 transition-colors">
                <Quote size={40} />
              </div>
              
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={16} 
                    className={i < t.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-600"} 
                  />
                ))}
              </div>

              <p className="text-gray-300 mb-8 leading-relaxed italic">"{t.content}"</p>

              <div className="flex items-center gap-4">
                <img 
                  src={t.avatar} 
                  alt={t.name} 
                  className="w-12 h-12 rounded-full ring-2 ring-brand-blue/20"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="font-bold">{t.name}</div>
                  <div className="text-xs text-brand-blue font-medium">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
