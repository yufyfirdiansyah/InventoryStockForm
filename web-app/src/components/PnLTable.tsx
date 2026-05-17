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

export function PnLTable() {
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
          {mockPnLHistory.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.ticker}</TableCell>
              <TableCell>{item.trader}</TableCell>
              <TableCell>{item.tanggal_jual}</TableCell>
              <TableCell className="text-right">{item.lot_terjual}</TableCell>
              <TableCell className="text-right">
                Rp {item.cogs.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                Rp {item.net_sell.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className={`text-right font-semibold ${item.profit >= 0 ? "text-green-500" : "text-red-500"}`}>
                {item.profit >= 0 ? "+" : ""}Rp {item.profit.toLocaleString("id-ID")}
              </TableCell>
              <TableCell className={`text-right font-bold ${item.profit_pct >= 4.0 ? "text-emerald-500" : "text-amber-500"}`}>
                {item.profit_pct}%
              </TableCell>
              <TableCell className="text-right">
                <Badge variant="outline" className="border-emerald-500 text-emerald-500 bg-emerald-500/10">
                  {item.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
