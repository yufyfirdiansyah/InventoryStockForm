"use client";

import { useEffect, useState, useCallback } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TransactionForm } from "@/components/TransactionForm";
import { InventoryTable } from "@/components/InventoryTable";
import { PnLTable } from "@/components/PnLTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, Briefcase, Percent, RefreshCw, Loader2, AlertTriangle } from "lucide-react";

interface DashboardData {
  inventory: any[];
  pnl: any[];
  kpis: {
    totalPnL: number;
    winRate: number;
    avgProfit: number;
    activeLots: number;
  };
}

export default function Home() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    inventory: [],
    pnl: [],
    kpis: {
      totalPnL: 0,
      winRate: 100,
      avgProfit: 0,
      activeLots: 0
    }
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async (isSilent = false) => {
    if (isSilent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
    if (!scriptUrl) {
      setError("Variabel NEXT_PUBLIC_GOOGLE_SCRIPT_URL tidak ditemukan. Pastikan Anda sudah mengaturnya di Vercel Settings.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const response = await fetch(scriptUrl);
      if (!response.ok) {
        throw new Error(`HTTP Error! Status: ${response.status}`);
      }
      const data = await response.json();
      
      if (data.status === "error") {
        throw new Error(data.message || "Terjadi kesalahan pada backend Apps Script.");
      }

      setDashboardData(data);
    } catch (err: any) {
      console.error("Error fetching dashboard data:", err);
      setError(
        err.message || "Gagal terhubung ke Google Sheets API. Pastikan Deployment Apps Script Anda sudah dipublikasikan sebagai Web App."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleTransactionSuccess = () => {
    // Automatically fetch fresh data immediately on form submit!
    fetchDashboardData(true);
  };

  // Double-layer fallback for KPIs to scale them perfectly even if Apps Script has cached/old calculations
  const rawAvgProfit = dashboardData.kpis.avgProfit;
  const avgProfitVal = (rawAvgProfit !== 0 && Math.abs(rawAvgProfit) < 1.0) ? rawAvgProfit * 100 : rawAvgProfit;
  
  const rawWinRate = dashboardData.kpis.winRate;
  const winRateVal = (rawWinRate !== 0 && Math.abs(rawWinRate) < 1.0) ? rawWinRate * 100 : rawWinRate;

  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-12 space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
            Smart Inventory Stock Terminal
          </h1>
          <p className="text-muted-foreground mt-1">
            Automated 4%-5% profit lot matching, transaction recording, and PnL reporting.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => fetchDashboardData(true)} 
            disabled={loading || refreshing}
            className="flex items-center gap-2"
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Sync Data
          </Button>
          <ThemeToggle />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Card className="border-rose-500/20 bg-rose-500/5">
          <CardContent className="flex items-center gap-3 p-4 text-rose-500">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <div className="text-sm font-medium">{error}</div>
          </CardContent>
        </Card>
      )}

      {/* Loading Overlay */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
          <p className="text-muted-foreground text-sm font-medium animate-pulse">
            Connecting to Smart Google Sheet Ledger...
          </p>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className={`hover:scale-[1.01] transition-transform duration-200 shadow-sm border-emerald-500/20 bg-emerald-500/5`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                  Total Realized PnL
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${dashboardData.kpis.totalPnL >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                  {dashboardData.kpis.totalPnL >= 0 ? "+" : ""}
                  Rp {Math.round(dashboardData.kpis.totalPnL).toLocaleString("id-ID")}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Net profit after all buy & sell fees</p>
              </CardContent>
            </Card>

            <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Average Profit per Match
                </CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {avgProfitVal.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                </div>
                <p className="text-xs text-emerald-500 mt-1">
                  {avgProfitVal >= 4.0 ? "✓ Safely above 4% target" : "Under 4% target / Cut loss included"}
                </p>
              </CardContent>
            </Card>

            <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Smart Win Rate
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${winRateVal >= 80 ? "text-emerald-500" : "text-amber-500"}`}>
                  {winRateVal.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">Sells successfully matched for profit</p>
              </CardContent>
            </Card>

            <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Inventory Lots
                </CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.kpis.activeLots} Lots</div>
                <p className="text-xs text-muted-foreground mt-1">Open positions currently tracked</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Transaction Form */}
            <div className="col-span-1">
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>New Transaction Form</CardTitle>
                  <CardDescription>Record buy/sell execution details with proofs</CardDescription>
                </CardHeader>
                <CardContent>
                  <TransactionForm onSuccess={handleTransactionSuccess} />
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Inventory & PnL Tables */}
            <div className="col-span-1 lg:col-span-2 space-y-8">
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Open Positions (Inventory Lots)</CardTitle>
                  <CardDescription>
                    Currently held lots, cost basis (COGS), and calculated target exit prices for exactly 4% profit.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <InventoryTable data={dashboardData.inventory} />
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Realized Profit & Loss (PnL) Ledger</CardTitle>
                  <CardDescription>
                    Details of completed trades matched by the smart target-profit algorithm.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PnLTable data={dashboardData.pnl} />
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
