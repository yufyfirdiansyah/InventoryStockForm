"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const mockPnLHistory = [
  {
    id: "PNL-001",
    ticker: "BBRI",
    trader: "Yufy Firdiansyah",
    tanggal_jual: "2026-05-15",
    lot_terjual: 20,
    cogs: 9015000,       // Cost Basis (Buy Price + Buy Fee)
    net_sell: 9476250,    // Net Revenue (Sell Price - Sell Fee)
    profit: 461250,      // Net Profit
    profit_pct: 5.12,    // 5.12%
    status: "TARGET MET", // Met 4-5% profit
  },
  {
    id: "PNL-002",
    ticker: "BBCA",
    trader: "Rahmat Fadjar Hadi",
    tanggal_jual: "2026-05-16",
    lot_terjual: 50,
    cogs: 49073500,
    net_sell: 51228500,
    profit: 2155000,
    profit_pct: 4.39,
    status: "TARGET MET",
  },
  {
    id: "PNL-003",
    ticker: "ADRO",
    trader: "Yufy Firdiansyah",
    tanggal_jual: "2026-05-17",
    lot_terjual: 30,
    cogs: 7520000,
    net_sell: 7835000,
    profit: 315000,
    profit_pct: 4.19,
    status: "TARGET MET",
  },
];

export interface PnLItem {
  id: string;
  ticker: string;
  trader: string;
  tanggal_jual: string;
  lot_terjual: number;
  cogs: number;
  net_sell: number;
  profit: number;
  profit_pct: number;
  status: string;
}

interface PnLTableProps {
  data?: PnLItem[];
}

export function PnLTable({ data = [] }: PnLTableProps) {
  return (
    <div className="rounded-md border border-border bg-card text-card-foreground shadow">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ticker</TableHead>
            <TableHead>Trader</TableHead>
            <TableHead>Tanggal Jual</TableHead>
            <TableHead className="text-right">Lot</TableHead>
            <TableHead className="text-right">COGS (Buy + Fee)</TableHead>
            <TableHead className="text-right">Net Sell (Sell - Fee)</TableHead>
            <TableHead className="text-right">Realized PnL</TableHead>
            <TableHead className="text-right">Profit %</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-8 text-muted-foreground text-sm">
                No realized profit records yet. Submit a matching <span className="text-emerald-500 font-bold">SELL</span> transaction to trigger a smart profit match!
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => {
              // Double-layered fallback: calculate percentage from raw profit and cogs to be 100% correct
              let pctToDisplay = item.profit_pct;
              if (item.cogs && item.cogs > 0) {
                pctToDisplay = (item.profit / item.cogs) * 100;
              } else if (pctToDisplay && Math.abs(pctToDisplay) <= 1.0) {
                pctToDisplay = pctToDisplay * 100;
              }
              
              return (
                <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="font-semibold text-primary">{item.ticker}</TableCell>
                  <TableCell className="text-muted-foreground">{item.trader}</TableCell>
                  <TableCell>{item.tanggal_jual}</TableCell>
                  <TableCell className="text-right font-medium">{item.lot_terjual}</TableCell>
                  <TableCell className="text-right">
                    Rp {Math.round(item.cogs).toLocaleString("id-ID")}
                  </TableCell>
                  <TableCell className="text-right">
                    Rp {Math.round(item.net_sell).toLocaleString("id-ID")}
                  </TableCell>
                  <TableCell className={`text-right font-semibold ${item.profit >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                    {item.profit >= 0 ? "+" : ""}Rp {Math.round(item.profit).toLocaleString("id-ID")}
                  </TableCell>
                  <TableCell className={`text-right font-bold ${pctToDisplay >= 4.0 ? "text-emerald-500" : "text-amber-500"}`}>
                    {pctToDisplay.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className={`border-emerald-500/30 text-emerald-500 bg-emerald-500/5 ${pctToDisplay >= 4.0 ? "border-emerald-500/30 text-emerald-500 bg-emerald-500/5" : "border-amber-500/30 text-amber-500 bg-amber-500/5"}`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
