import { motion } from "motion/react";
import { useEffect, useState } from "react";

interface StatProps {
  label: string;
  value: string;
  suffix?: string;
  key?: any;
}

function StatCard({ label, value, suffix }: StatProps) {
  const [count, setCount] = useState(0);
  const numericValue = parseInt(value.replace(/[^0-9]/g, ""));

  useEffect(() => {
    let start = 0;
    const end = numericValue;
    const duration = 2000;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [numericValue]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="glass rounded-3xl p-8 flex flex-col items-center text-center group hover:border-brand-blue/30 transition-all"
    >
      <div className="text-4xl lg:text-5xl font-bold mb-2 text-white group-hover:text-brand-blue transition-colors">
        {value.startsWith("$") ? "$" : ""}
        {count.toLocaleString()}
        {suffix || ""}
      </div>
      <div className="text-gray-400 text-sm font-medium uppercase tracking-wider">{label}</div>
    </motion.div>
  );
}

export default function Stats() {
  const stats = [
    { label: "Active Traders", value: "25000", suffix: "+" },
    { label: "Total Volume", value: "$450", suffix: "M+" },
    { label: "Countries Supported", value: "120", suffix: "+" },
    { label: "Average ROI", value: "18", suffix: "%" },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value} suffix={stat.suffix} />
          ))}
        </div>
      </div>
    </section>
  );
}
