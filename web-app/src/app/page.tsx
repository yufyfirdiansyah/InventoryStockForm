import { ThemeToggle } from "@/components/ThemeToggle";
import { TransactionForm } from "@/components/TransactionForm";
import { InventoryTable } from "@/components/InventoryTable";
import { PnLTable } from "@/components/PnLTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, Briefcase, Percent } from "lucide-react";

export default function Home() {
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
        <ThemeToggle />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm border-emerald-500/20 bg-emerald-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
              Total Realized PnL
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-500">+Rp 2.931.250</div>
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
            <div className="text-2xl font-bold">4.57%</div>
            <p className="text-xs text-emerald-500 mt-1">✓ Safely above 4% target</p>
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
            <div className="text-2xl font-bold text-emerald-500">100%</div>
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
            <div className="text-2xl font-bold">150 Lots</div>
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
              <TransactionForm />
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
              <InventoryTable />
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
              <PnLTable />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
