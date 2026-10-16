import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Globe, ChevronDown, Bell, Calendar, Download, Code2, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, CreditCard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import StatsCards from "@/components/dashboard/StatsCards";
import PageViewsChart from "@/components/dashboard/PageViewsChart";
import ConnectSiteDialog from "@/components/dashboard/ConnectSiteDialog";
import { TopPagesTable, ReferrersTable, CountriesTable, DevicesBrowsers } from "@/components/dashboard/AnalyticsTables";
import { useSites, useAnalytics, type Site } from "@/hooks/useAnalytics";

const Dashboard = () => {
  const { sites, reload } = useSites();
  const { signOut } = useAuth();
  const { plan } = useSubscription();
  const navigate = useNavigate();
  const [siteId, setSiteId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [installSite, setInstallSite] = useState<Site | null>(null);
  const days = 14;
  const current = sites.find((s) => s.id === siteId) ?? sites[0];
  const selectedSite = current ?? { id: null, name: "No site yet" };
  const { metrics, loading } = useAnalytics(selectedSite.id ?? null, days);
  const realtimeVisitors = metrics.online;

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <nav className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-bold">
              <BarChart3 className="w-5 h-5 text-primary" />
              <span className="hidden sm:inline">WebChaser</span>
            </Link>

            {/* Site selector */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary text-sm hover:bg-secondary/80 transition-colors max-w-[160px]">
                <Globe className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{selectedSite.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {sites.map((s) => (
                  <DropdownMenuItem key={s.id} onClick={() => setSiteId(s.id)}>{s.name} <span className="ml-2 text-xs text-muted-foreground">{s.domain}</span></DropdownMenuItem>
                ))}
                {sites.length > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem onClick={() => { setInstallSite(null); setDialogOpen(true); }}>
                  <Plus className="w-3.5 h-3.5 mr-2" /> Add website
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-3">
            {/* Realtime badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-medium text-primary">{realtimeVisitors} online</span>
            </div>

            <Link to="/billing" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs hover:bg-secondary">
              <CreditCard className="w-3.5 h-3.5" /> {plan}
            </Link>
            <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Billing" onClick={() => navigate("/billing")}>
              <Bell className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Sign out" onClick={async () => { await signOut(); navigate("/"); }}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Dashboard content */}
      <main className="container px-6 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold">{selectedSite.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">Analytics overview</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" asChild><Link to="/audits"><Code2 className="w-3.5 h-3.5" />Audit insights</Link></Button>
              <Button size="sm" className="text-xs gap-2" onClick={() => { setInstallSite(current ?? null); setDialogOpen(true); }}>
                {current ? <><Code2 className="w-3.5 h-3.5" /> Install snippet</> : <><Plus className="w-3.5 h-3.5" /> Connect website</>}
              </Button>
              <Button variant="outline" size="sm" className="text-xs gap-2">
                <Calendar className="w-3.5 h-3.5" />
                Last 14 days
              </Button>
              <Button variant="outline" size="sm" className="text-xs gap-2">
                <Download className="w-3.5 h-3.5" />
                Export
              </Button>
            </div>
          </div>
          <ConnectSiteDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            plan={plan}
            siteCount={sites.length}
            site={installSite}
            onCreated={(s) => { reload(); setSiteId(s.id); }}
          />

          {/* Stats */}
          <div className="mb-6">
            <StatsCards {...metrics} loading={loading} />
          </div>

          {/* Chart */}
          <div className="mb-6">
            <PageViewsChart data={metrics.series} days={days} />
          </div>

          {/* Tables grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <TopPagesTable />
            <ReferrersTable />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <CountriesTable />
            <DevicesBrowsers />
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
