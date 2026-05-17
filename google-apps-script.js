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
 * Handle incoming dashboard query requests from the Web App API (Next.js)
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // 1. Create a transaction lookup map to resolve trader names for realized PnL entries
    const txSheet = ss.getSheetByName("Transactions_Log");
    const txTraderMap = {};
    if (txSheet) {
      const txValues = txSheet.getDataRange().getValues();
      const txHeaders = txValues[0];
      const idIdx = txHeaders.indexOf("ID");
      const traderIdx = txHeaders.indexOf("Nama_Trader");
      if (idIdx !== -1 && traderIdx !== -1) {
        for (let i = 1; i < txValues.length; i++) {
          txTraderMap[txValues[i][idIdx]] = txValues[i][traderIdx];
        }
      }
    }
    
    // 2. Fetch Open Inventory Lots
    const invSheet = ss.getSheetByName("Inventory_Lots");
    const invData = [];
    if (invSheet) {
      const values = invSheet.getDataRange().getValues();
      const headers = values[0];
      const idBeliIdx = headers.indexOf("ID_Beli");
      const tickerIdx = headers.indexOf("Ticker");
      const tglBeliIdx = headers.indexOf("Tanggal_Beli");
      const hrgBeliIdx = headers.indexOf("Harga_Beli");
      const komBeliIdx = headers.indexOf("Komisi_Beli");
      const lotAwalIdx = headers.indexOf("Lot_Awal");
      const lotTersisaIdx = headers.indexOf("Lot_Tersisa");
      const targetIdx = headers.indexOf("Target_Sell_Price_4Pct");
      const statusIdx = headers.indexOf("Status");
      
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        if (row[statusIdx] === "OPEN") {
          const lotTersisa = parseInt(row[lotTersisaIdx]);
          const hargaBeli = parseFloat(row[hrgBeliIdx]);
          const lotAwal = parseInt(row[lotAwalIdx]);
          const komisiBeli = parseFloat(row[komBeliIdx]);
          // COGS = Buy Price * Lot_Tersisa * 100 + Proportional Buy Fee
          const cogsVal = (hargaBeli * lotTersisa * LOT_MULTIPLIER) + (komisiBeli * (lotTersisa / lotAwal));
          
          invData.push({
            id: row[idBeliIdx],
            ticker: row[tickerIdx],
            tanggal_beli: row[tglBeliIdx] instanceof Date ? row[tglBeliIdx].toISOString().split('T')[0] : row[tglBeliIdx],
            harga_beli: hargaBeli,
            lot_tersisa: lotTersisa,
            cogs: cogsVal,
            target_sell_price: parseFloat(row[targetIdx]),
            status: row[statusIdx]
          });
        }
      }
    }
    
    // 3. Fetch Realized PnL History
    const pnlSheet = ss.getSheetByName("Realized_PnL");
    const pnlData = [];
    let totalPnL = 0;
    let profitMatches = 0;
    let totalMatches = 0;
    let sumProfitPct = 0;
    
    if (pnlSheet) {
      const values = pnlSheet.getDataRange().getValues();
      const headers = values[0];
      const idJualIdx = headers.indexOf("ID_Jual");
      const idBeliIdx = headers.indexOf("ID_Beli_Matched");
      const tickerIdx = headers.indexOf("Ticker");
      const tglJualIdx = headers.indexOf("Tanggal_Jual");
      const lotTerjualIdx = headers.indexOf("Lot_Terjual");
      const cogsIdx = headers.indexOf("COGS");
      const netSellIdx = headers.indexOf("Net_Sell_Value");
      const profitIdx = headers.indexOf("Realized_Profit");
      const pctIdx = headers.indexOf("Profit_Percentage");
      const statusIdx = headers.indexOf("Status");
      
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        const profitVal = parseFloat(row[profitIdx]);
        
        const rawPct = row[pctIdx];
        let profitPct = 0;
        if (typeof rawPct === "number") {
          profitPct = rawPct * 100;
        } else {
          profitPct = parseFloat(rawPct.toString().replace("%", "")) || 0;
        }
        profitPct = parseFloat(profitPct.toFixed(2));
        
        totalPnL += profitVal;
        totalMatches++;
        sumProfitPct += profitPct;
        if (profitVal >= 0) {
          profitMatches++;
        }
        
        const idJual = row[idJualIdx];
        
        pnlData.push({
          id: idJual + "-" + row[idBeliIdx],
          ticker: row[tickerIdx],
          trader: txTraderMap[idJual] || "System Match",
          tanggal_jual: row[tglJualIdx] instanceof Date ? row[tglJualIdx].toISOString().split('T')[0] : row[tglJualIdx],
          lot_terjual: parseInt(row[lotTerjualIdx]),
          cogs: parseFloat(row[cogsIdx]),
          net_sell: parseFloat(row[netSellIdx]),
          profit: profitVal,
          profit_pct: profitPct,
          status: row[statusIdx]
        });
      }
    }
    
    // Calculate final metrics
    const winRate = totalMatches > 0 ? (profitMatches / totalMatches) * 100 : 100;
    const avgProfit = totalMatches > 0 ? (sumProfitPct / totalMatches) : 0;
    let activeLots = 0;
    invData.forEach(item => { activeLots += item.lot_tersisa; });
    
    const responseData = {
      inventory: invData,
      pnl: pnlData,
      kpis: {
        totalPnL: totalPnL,
        winRate: parseFloat(winRate.toFixed(2)),
        avgProfit: parseFloat(avgProfit.toFixed(2)),
        activeLots: activeLots
      }
    };
    
    return ContentService.createTextOutput(JSON.stringify(responseData))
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
