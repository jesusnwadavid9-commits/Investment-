import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    question: "Is AITrade suitable for beginners?",
    answer: "Yes! AITrade was designed with simplicity in mind. While we offer advanced tools for professional traders, our preset AI strategies allow beginners to start automated trading with just a few clicks."
  },
  {
    question: "How secure is my API connection?",
    answer: "We use bank-grade RSA encryption for all API connections. Your API keys are stored in encrypted vaults and we never request withdrawal permissions, ensuring your funds always stay in your exchange account."
  },
  {
    question: "Which exchanges are supported?",
    answer: "We currently support major exchanges including Binance, Coinbase, Kraken, OKX, and Bybit. We are constantly adding support for more exchanges based on user demand."
  },
  {
    question: "What are the subscription fees?",
    answer: "AITrade offers a free tier for basic features and premium plans starting at $29/month. We also offer a 14-day free trial on all professional plans so you can test our strategies without risk."
  }
];

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
  key?: any;
}

function FAQItem({ question, answer, isOpen, onClick }: FAQItemProps) {
  return (
    <div className="mb-4">
      <button
        onClick={onClick}
        className={`w-full glass p-6 rounded-2xl flex items-center justify-between text-left transition-all ${isOpen ? "border-brand-blue/40 ring-1 ring-brand-blue/20" : "hover:border-white/20"}`}
      >
        <span className="font-bold text-lg">{question}</span>
        {isOpen ? <ChevronUp className="text-brand-blue" /> : <ChevronDown className="text-gray-500" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-6 text-gray-400 leading-relaxed border-x border-b border-white/5 rounded-b-2xl glass mt-[-1rem] pt-8">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 relative">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-brand-blue text-sm font-bold uppercase tracking-[0.2em] mb-4">Support</h2>
            <h3 className="text-4xl lg:text-5xl font-bold mb-6">Frequently Asked <span className="text-gradient">Questions</span></h3>
          </motion.div>
        </div>

        <div>
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
