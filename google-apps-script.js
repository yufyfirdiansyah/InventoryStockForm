/**
 * SMART INVENTORY STOCK SYSTEM - GOOGLE APPS SCRIPT BACKEND
 * Copy and paste this code into your Google Sheets > Extensions > Apps Script editor.
 */

const TARGET_PROFIT_PERCENTAGE = 0.04; // 4%
const LOT_MULTIPLIER = 100; // 1 Lot = 100 Shares

/**
 * Handle incoming transaction requests from the Web App API (Next.js)
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const result = recordTransaction(data);
    return ContentService.createTextOutput(JSON.stringify({ status: "success", result: result }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Function to record a transaction and execute matching rules
 */
function recordTransaction(tx) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const txSheet = ss.getSheetByName("Transactions_Log");
  const invSheet = ss.getSheetByName("Inventory_Lots");
  const pnlSheet = ss.getSheetByName("Realized_PnL");
  
  if (!txSheet || !invSheet || !pnlSheet) {
    throw new Error("Missing sheets. Please ensure Transactions_Log, Inventory_Lots, and Realized_PnL exist.");
  }
  
  const txId = Utilities.getUuid();
  const timestamp = new Date();
  
  // Format variables
  const price = parseFloat(tx.harga);
  const lot = parseInt(tx.lot);
  const komisi = parseFloat(tx.komisi || 0);
  const totalValue = price * lot * LOT_MULTIPLIER;
  
  // 1. Write to Transactions_Log
  // Columns: ID, Timestamp, Tanggal_Transaksi, Jam_Transaksi, Nama_Trader, Ticker, Aksi, Harga, Lot, Komisi, Total_Value, Kondisi, Bukti_Screenshot
  txSheet.appendRow([
    txId,
    timestamp,
    tx.tanggal,
    tx.jam,
    tx.nama_trader,
    tx.ticker.toUpperCase(),
    tx.aksi.toUpperCase(),
    price,
    lot,
    komisi,
    totalValue,
    tx.kondisi,
    tx.bukti_screenshot || ""
  ]);
  
  // 2. Process logic based on BUY or SELL
  if (tx.aksi.toUpperCase() === "BUY") {
    // Write new lot to Inventory_Lots
    // Columns: ID_Beli, Ticker, Tanggal_Beli, Harga_Beli, Komisi_Beli, Lot_Awal, Lot_Tersisa, Target_Sell_Price_4Pct, Status
    const cogs = totalValue + komisi;
    
    // Target_Sell_Price = (COGS * 1.04) / (Lot * 100 * (1 - Sell_Fee_Pct)) -> Assumes 0.25% default sell fee
    const sellFeePct = 0.0025; 
    const targetSellPrice = Math.ceil((cogs * 1.04) / (lot * LOT_MULTIPLIER * (1 - sellFeePct)));
    
    invSheet.appendRow([
      txId,
      tx.ticker.toUpperCase(),
      tx.tanggal,
      price,
      komisi,
      lot,
      lot, // Lot_Tersisa starts as Lot_Awal
      targetSellPrice,
      "OPEN"
    ]);
    
    return { txId: txId, type: "BUY", targetSellPrice: targetSellPrice };
  } 
  else if (tx.aksi.toUpperCase() === "SELL") {
    // Process "Smart Profit Matching"
    return matchSellTransaction(txId, tx, ss, invSheet, pnlSheet);
  }
}

/**
 * Executes Smart Matching Logic for Sells
 */
function matchSellTransaction(sellTxId, tx, ss, invSheet, pnlSheet) {
  const ticker = tx.ticker.toUpperCase();
  const sellPrice = parseFloat(tx.harga);
  let sellLotRemaining = parseInt(tx.lot);
  const totalSellLot = sellLotRemaining;
  const totalSellKomisi = parseFloat(tx.komisi || 0);
  
  const invDataRange = invSheet.getDataRange();
  const invValues = invDataRange.getValues();
  const invHeaders = invValues[0];
  
  const idBeliIdx = invHeaders.indexOf("ID_Beli");
  const tickerIdx = invHeaders.indexOf("Ticker");
  const tglBeliIdx = invHeaders.indexOf("Tanggal_Beli");
  const hrgBeliIdx = invHeaders.indexOf("Harga_Beli");
  const komBeliIdx = invHeaders.indexOf("Komisi_Beli");
  const lotAwalIdx = invHeaders.indexOf("Lot_Awal");
  const lotTersisaIdx = invHeaders.indexOf("Lot_Tersisa");
  const statusIdx = invHeaders.indexOf("Status");
  
  let openLots = [];
  
  // Find all open buy lots for this ticker
  for (let i = 1; i < invValues.length; i++) {
    const row = invValues[i];
    if (row[tickerIdx] === ticker && row[statusIdx] === "OPEN" && row[lotTersisaIdx] > 0) {
      openLots.push({
        rowIndex: i + 1, // 1-indexed and accounts for header
        id: row[idBeliIdx],
        date: new Date(row[tglBeliIdx]).getTime(),
        hargaBeli: parseFloat(row[hrgBeliIdx]),
        komisiBeli: parseFloat(row[komBeliIdx]),
        lotAwal: parseInt(row[lotAwalIdx]),
        lotTersisa: parseInt(row[lotTersisaIdx])
      });
    }
  }
  
  if (openLots.length === 0) {
    throw new Error("No OPEN buy inventory lots available for ticker " + ticker);
  }
  
  // Evaluate hypothetical profit percentages for matching selection
  openLots.forEach(lot => {
    // COGS = Buy Price * Lot_Tersisa * 100 + Proportional Buy Fee
    const lotCogs = (lot.hargaBeli * lot.lotTersisa * LOT_MULTIPLIER) + (lot.komisiBeli * (lot.lotTersisa / lot.lotAwal));
    
    // Net Sell = Sell Price * Lot_Tersisa * 100 - Proportional Sell Fee
    const lotNetSell = (sellPrice * lot.lotTersisa * LOT_MULTIPLIER) - (totalSellKomisi * (lot.lotTersisa / totalSellLot));
    
    lot.profitPct = (lotNetSell - lotCogs) / lotCogs;
  });
  
  let matches = [];
  
  // Keep matching until the sell lots are fully satisfied
  while (sellLotRemaining > 0 && openLots.length > 0) {
    // 1. Identify lots hitting the target (>= 4%)
    const targetLots = openLots.filter(l => l.profitPct >= TARGET_PROFIT_PERCENTAGE);
    
    let selectedLot = null;
    if (targetLots.length > 0) {
      // Priority 1: Pick oldest lot (by date ascending)
      targetLots.sort((a, b) => a.date - b.date);
      selectedLot = targetLots[0];
    } else {
      // Priority 2: Pick the lot yielding closest to the target (highest profitPct descending)
      openLots.sort((a, b) => b.profitPct - a.profitPct);
      selectedLot = openLots[0];
    }
    
    const matchedLots = Math.min(sellLotRemaining, selectedLot.lotTersisa);
    
    // Calculate final proportional values for this match segment
    const segmentCogs = (selectedLot.hargaBeli * matchedLots * LOT_MULTIPLIER) + (selectedLot.komisiBeli * (matchedLots / selectedLot.lotAwal));
    const segmentNetSell = (sellPrice * matchedLots * LOT_MULTIPLIER) - (totalSellKomisi * (matchedLots / totalSellLot));
    const realizedPnL = segmentNetSell - segmentCogs;
    const profitPctFinal = (realizedPnL / segmentCogs) * 100;
    
    // Update inventory sheet row
    const newLotTersisa = selectedLot.lotTersisa - matchedLots;
    invSheet.getRange(selectedLot.rowIndex, lotTersisaIdx + 1).setValue(newLotTersisa);
    if (newLotTersisa === 0) {
      invSheet.getRange(selectedLot.rowIndex, statusIdx + 1).setValue("CLOSED");
    }
    
    // Write match record to Realized_PnL
    // Columns: ID_Jual, ID_Beli_Matched, Ticker, Tanggal_Jual, Lot_Terjual, COGS, Net_Sell_Value, Realized_Profit, Profit_Percentage, Status
    const statusTag = profitPctFinal >= 4.0 ? "TARGET MET" : "TARGET NOT MET / CUT LOSS";
    pnlSheet.appendRow([
      sellTxId,
      selectedLot.id,
      ticker,
      tx.tanggal,
      matchedLots,
      segmentCogs,
      segmentNetSell,
      realizedPnL,
      profitPctFinal.toFixed(2) + "%",
      statusTag
    ]);
    
    matches.push({
      matchedBuyId: selectedLot.id,
      matchedLots: matchedLots,
      realizedPnL: realizedPnL,
      profitPct: profitPctFinal
    });
    
    sellLotRemaining -= matchedLots;
    
    // Remove the selected lot from consideration in this loop if fully closed
    openLots = openLots.filter(l => l.id !== selectedLot.id);
  }
  
  if (sellLotRemaining > 0) {
    throw new Error("Sold lots exceeded open buy inventory lots by " + sellLotRemaining + " lots.");
  }
  
  return { status: "success", matchedCount: matches.length, matches: matches };
}
