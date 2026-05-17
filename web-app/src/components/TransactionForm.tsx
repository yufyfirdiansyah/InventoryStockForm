"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

// Google Apps Script API Endpoint URL (Loaded securely from .env.local, never exposed to Git)
const GOOGLE_SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "";

export interface TransactionFormProps {
  onSuccess?: () => void;
}

export function TransactionForm({ onSuccess }: TransactionFormProps) {
  const [traderName, setTraderName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [ticker, setTicker] = useState("");
  const [aksi, setAksi] = useState("");
  const [harga, setHarga] = useState("");
  const [lot, setLot] = useState("");
  const [komisi, setKomisi] = useState("");
  const [kondisi, setKondisi] = useState("");
  const [screenshot, setScreenshot] = useState<string>("");
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Convert uploaded image to Base64 string for spreadsheet upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!traderName || !date || !time || !ticker || !aksi || !harga || !lot || !kondisi) {
      setError("Semua kolom wajib diisi kecuali Komisi & Screenshot.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    const payload = {
      nama_trader: traderName === "yufy" ? "Yufy Firdiansyah" : "Rahmat Fadjar Hadi",
      tanggal: date,
      jam: time,
      ticker: ticker.toUpperCase(),
      aksi: aksi.toUpperCase(),
      harga: parseFloat(harga),
      lot: parseInt(lot),
      komisi: parseFloat(komisi || "0"),
      kondisi: kondisi,
      bukti_screenshot: screenshot || ""
    };

    try {
      // Direct POST to Apps Script Web App bypasses CORS using text/plain content-type
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
        mode: "no-cors" // Safe execution for standard simple requests to Apps Script
      });

      setSuccess(true);
      
      // Clear inputs on successful execution
      setTicker("");
      setHarga("");
      setLot("");
      setKomisi("");
      setKondisi("");
      setScreenshot("");
      
      // Trigger live refresh
      onSuccess?.();
      
    } catch (err) {
      setError("Gagal mengirim data. Silakan periksa koneksi internet Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500 text-emerald-500 text-sm rounded-md font-medium">
          ✓ Transaksi berhasil dicatat dan disinkronkan ke Google Sheet!
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500 text-rose-500 text-sm rounded-md font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* Trader Name */}
      <div className="space-y-2">
        <Label htmlFor="trader-name">Nama Trader</Label>
        <Select value={traderName} onValueChange={(val) => setTraderName(val || "")}>
          <SelectTrigger id="trader-name">
            <SelectValue placeholder="Pilih Nama Trader" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="yufy">Yufy Firdiansyah</SelectItem>
            <SelectItem value="rahmat">Rahmat Fadjar Hadi</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tanggal, Jam, Ticker Grid */}
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        <div className="space-y-2">
          <Label htmlFor="date" className="text-xs md:text-sm">Tanggal</Label>
          <Input 
            id="date" 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="time" className="text-xs md:text-sm">Jam (WIB)</Label>
          <Input 
            id="time" 
            type="time" 
            value={time} 
            onChange={(e) => setTime(e.target.value)} 
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ticker" className="text-xs md:text-sm">Ticker</Label>
          <Input 
            id="ticker" 
            placeholder="e.g. BBRI" 
            value={ticker} 
            onChange={(e) => setTicker(e.target.value)} 
          />
        </div>
      </div>
      
      {/* Aksi & Harga Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="aksi">Aksi</Label>
          <Select value={aksi} onValueChange={(val) => setAksi(val || "")}>
            <SelectTrigger id="aksi">
              <SelectValue placeholder="Pilih Aksi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="buy">BUY</SelectItem>
              <SelectItem value="sell">SELL</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="harga">Harga</Label>
          <Input 
            id="harga" 
            type="number" 
            placeholder="0" 
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
          />
        </div>
      </div>

      {/* Lot & Komisi Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="lot">Lot</Label>
          <Input 
            id="lot" 
            type="number" 
            placeholder="0" 
            value={lot}
            onChange={(e) => setLot(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="komisi">Komisi (Total Rp)</Label>
          <Input 
            id="komisi" 
            type="number" 
            placeholder="0" 
            value={komisi}
            onChange={(e) => setKomisi(e.target.value)}
          />
        </div>
      </div>

      {/* Kondisi Selector */}
      <div className="space-y-2">
        <Label htmlFor="kondisi">Kondisi</Label>
        <Select value={kondisi} onValueChange={(val) => setKondisi(val || "")}>
          <SelectTrigger id="kondisi">
            <SelectValue placeholder="Pilih Kondisi Transaksi" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Buy">Buy</SelectItem>
            <SelectItem value="No Trade">No Trade</SelectItem>
            <SelectItem value="Sell diatas 4%">Sell diatas 4%</SelectItem>
            <SelectItem value="Sell dibawah 4% / Cut Loss">Sell dibawah 4% / Cut Loss</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Upload Screenshot */}
      <div className="space-y-2">
        <Label htmlFor="screenshot">Upload Screenshot (Bukti Transaksi)</Label>
        <Input 
          id="screenshot" 
          type="file" 
          accept="image/*"
          onChange={handleFileChange}
          className="cursor-pointer file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" 
        />
      </div>

      <Button className="w-full mt-2" type="submit" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Mengirim Data ke Sheet...
          </>
        ) : (
          "Submit Transaction"
        )}
      </Button>
    </form>
  );
}
