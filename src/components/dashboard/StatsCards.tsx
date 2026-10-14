import { motion } from "framer-motion";
import { ArrowUp, ArrowDown, Eye, Users, Timer, TrendingDown } from "lucide-react";

interface Props {
  pageViews: number;
  pageViewsChange: number;
  uniqueVisitors: number;
  visitorsChange: number;
  bounceRate: number;
  bounceRateChange: number;
  avgDuration: string;
  durationChange: number;
  loading?: boolean;
}

const StatsCards = (props: Props) => {
  const stats = [
    { label: "Page Views", value: (props.pageViews ?? 0).toLocaleString(), change: props.pageViewsChange ?? 0, icon: Eye },
    { label: "Unique Visitors", value: (props.uniqueVisitors ?? 0).toLocaleString(), change: props.visitorsChange ?? 0, icon: Users },
    { label: "Bounce Rate", value: `${props.bounceRate ?? 0}%`, change: props.bounceRateChange ?? 0, icon: TrendingDown },
    { label: "Avg. Duration", value: props.avgDuration ?? "0s", change: props.durationChange ?? 0, icon: Timer },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="glass rounded-xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs sm:text-sm text-muted-foreground">{stat.label}</span>
            <stat.icon className="w-4 h-4 text-muted-foreground shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold mb-1">{props.loading ? "—" : stat.value}</div>
          <div className={`flex items-center gap-1 text-[11px] sm:text-xs font-medium ${stat.change >= 0 ? "text-primary" : "text-destructive"}`}>
            {stat.change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            {Math.abs(stat.change)}% vs previous period
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StatsCards;
