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

const mockInventory = [
  {
    id: "TRX-001",
    ticker: "BBRI",
    tanggal_beli: "2026-05-10",
    harga_beli: 4500,
    lot_tersisa: 50,
    cogs: 22533750, // Including ~0.15% buy fee
    target_sell_price: 4700, // Pre-calculated to hit 4% net
    status: "OPEN",
  },
  {
    id: "TRX-002",
    ticker: "BBCA",
    tanggal_beli: "2026-05-12",
    harga_beli: 9800,
    lot_tersisa: 100,
    cogs: 98147000, 
    target_sell_price: 10230,
    status: "OPEN",
  },
];

export interface InventoryItem {
  id: string;
  ticker: string;
  tanggal_beli: string;
  harga_beli: number;
  lot_tersisa: number;
  cogs: number;
  target_sell_price: number;
  status: string;
}

interface InventoryTableProps {
  data?: InventoryItem[];
}

export function InventoryTable({ data = [] }: InventoryTableProps) {
  return (
    <div className="rounded-md border border-border bg-card text-card-foreground shadow">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ticker</TableHead>
            <TableHead>Tanggal Beli</TableHead>
            <TableHead className="text-right">Harga Beli</TableHead>
            <TableHead className="text-right">Lot Tersisa</TableHead>
            <TableHead className="text-right">COGS (Inc. Fee)</TableHead>
            <TableHead className="text-right font-bold text-emerald-500">Target Sell (4%)</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-sm">
                No active inventory lots. Record a <span className="text-emerald-500 font-bold">BUY</span> transaction to populate this table!
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => (
              <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="font-semibold text-emerald-500">{item.ticker}</TableCell>
                <TableCell>{item.tanggal_beli}</TableCell>
                <TableCell className="text-right">
                  Rp {item.harga_beli.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right font-medium">{item.lot_tersisa}</TableCell>
                <TableCell className="text-right">
                  Rp {Math.round(item.cogs).toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right font-bold text-emerald-500">
                  Rp {item.target_sell_price.toLocaleString("id-ID")}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant="outline" className="border-emerald-500/30 text-emerald-500 bg-emerald-500/5 animate-pulse">
                    {item.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
