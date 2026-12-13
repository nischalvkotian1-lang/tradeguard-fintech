export interface NSEStock {
  symbol: string;
  displaySymbol: string;
  name: string;
  sector: string;
  exchange: 'NSE';
  price: number;
  peRatio: number;
  intradayChangePercent: number;
  week52High: number;
  beta: number;
}

export const NSE_STOCKS: NSEStock[] = [
  { symbol: 'TATAMOTORS.NS', displaySymbol: 'TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Auto', exchange: 'NSE', price: 820, peRatio: 14.5, intradayChangePercent: -1.4, week52High: 1179, beta: 1.38 },
  { symbol: 'TATASTEEL.NS', displaySymbol: 'TATASTEEL', name: 'Tata Steel Ltd', sector: 'Metals', exchange: 'NSE', price: 150, peRatio: 14.0, intradayChangePercent: 1.8, week52High: 184, beta: 1.42 },
  { symbol: 'TCS.NS', displaySymbol: 'TCS', name: 'Tata Consultancy Services Ltd', sector: 'IT', exchange: 'NSE', price: 3850, peRatio: 27.5, intradayChangePercent: 0.6, week52High: 4592, beta: 0.96 },
  { symbol: 'TATACONSUM.NS', displaySymbol: 'TATACONSUM', name: 'Tata Consumer Products Ltd', sector: 'FMCG', exchange: 'NSE', price: 960, peRatio: 60.0, intradayChangePercent: -0.9, week52High: 1269, beta: 0.78 },
  { symbol: 'TATAPOWER.NS', displaySymbol: 'TATAPOWER', name: 'Tata Power Co Ltd', sector: 'Energy', exchange: 'NSE', price: 410, peRatio: 35.0, intradayChangePercent: 2.3, week52High: 494, beta: 1.24 },
  { symbol: 'TATACHEM.NS', displaySymbol: 'TATACHEM', name: 'Tata Chemicals Ltd', sector: 'Chemicals', exchange: 'NSE', price: 1050, peRatio: 24.0, intradayChangePercent: -1.8, week52High: 1349, beta: 1.18 },
  { symbol: 'TATAELXSI.NS', displaySymbol: 'TATAELXSI', name: 'Tata Elxsi Ltd', sector: 'IT', exchange: 'NSE', price: 6800, peRatio: 42.0, intradayChangePercent: -2.1, week52High: 9080, beta: 1.12 },
  { symbol: 'TATACOMM.NS', displaySymbol: 'TATACOMM', name: 'Tata Communications Ltd', sector: 'Telecom', exchange: 'NSE', price: 1750, peRatio: 35.0, intradayChangePercent: 0.9, week52High: 2175, beta: 1.08 },
  { symbol: 'TITAN.NS', displaySymbol: 'TITAN', name: 'Titan Company Ltd', sector: 'Consumer', exchange: 'NSE', price: 3300, peRatio: 75.0, intradayChangePercent: 1.4, week52High: 3867, beta: 0.94 },
  { symbol: 'TRENT.NS', displaySymbol: 'TRENT', name: 'Trent Ltd', sector: 'Consumer', exchange: 'NSE', price: 6400, peRatio: 92.0, intradayChangePercent: 3.1, week52High: 8345, beta: 1.28 },

  { symbol: 'RELIANCE.NS', displaySymbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Energy', exchange: 'NSE', price: 2450, peRatio: 25.0, intradayChangePercent: 0.8, week52High: 3217, beta: 1.05 },
  { symbol: 'HDFCBANK.NS', displaySymbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking', exchange: 'NSE', price: 1720, peRatio: 18.0, intradayChangePercent: 0.5, week52High: 1880, beta: 1.20 },
  { symbol: 'INFY.NS', displaySymbol: 'INFY', name: 'Infosys Ltd', sector: 'IT', exchange: 'NSE', price: 1720, peRatio: 25.5, intradayChangePercent: 1.1, week52High: 2006, beta: 1.02 },
  { symbol: 'ICICIBANK.NS', displaySymbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking', exchange: 'NSE', price: 1280, peRatio: 17.5, intradayChangePercent: 0.7, week52High: 1362, beta: 1.22 },
  { symbol: 'HINDUNILVR.NS', displaySymbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', sector: 'FMCG', exchange: 'NSE', price: 2420, peRatio: 52.0, intradayChangePercent: -0.6, week52High: 3035, beta: 0.62 },
  { symbol: 'ITC.NS', displaySymbol: 'ITC', name: 'ITC Ltd', sector: 'FMCG', exchange: 'NSE', price: 475, peRatio: 26.0, intradayChangePercent: 0.4, week52High: 528, beta: 0.68 },
  { symbol: 'SBIN.NS', displaySymbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', exchange: 'NSE', price: 810, peRatio: 10.5, intradayChangePercent: 1.3, week52High: 912, beta: 1.32 },
  { symbol: 'BHARTIARTL.NS', displaySymbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom', exchange: 'NSE', price: 1620, peRatio: 44.0, intradayChangePercent: 1.9, week52High: 1779, beta: 0.98 },
  { symbol: 'KOTAKBANK.NS', displaySymbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', sector: 'Banking', exchange: 'NSE', price: 1780, peRatio: 19.5, intradayChangePercent: -0.4, week52High: 1942, beta: 1.18 },
  { symbol: 'LT.NS', displaySymbol: 'LT', name: 'Larsen & Toubro Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 3580, peRatio: 32.0, intradayChangePercent: 1.2, week52High: 3963, beta: 1.14 },
  { symbol: 'AXISBANK.NS', displaySymbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Banking', exchange: 'NSE', price: 1160, peRatio: 13.5, intradayChangePercent: -0.7, week52High: 1339, beta: 1.28 },
  { symbol: 'MARUTI.NS', displaySymbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', sector: 'Auto', exchange: 'NSE', price: 11400, peRatio: 26.0, intradayChangePercent: 0.3, week52High: 13680, beta: 0.92 },
  { symbol: 'BAJFINANCE.NS', displaySymbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'Banking', exchange: 'NSE', price: 6900, peRatio: 28.0, intradayChangePercent: 1.5, week52High: 7829, beta: 1.35 },
  { symbol: 'BAJAJFINSV.NS', displaySymbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd', sector: 'Banking', exchange: 'NSE', price: 1680, peRatio: 30.0, intradayChangePercent: 0.9, week52High: 2029, beta: 1.30 },
  { symbol: 'ASIANPAINT.NS', displaySymbol: 'ASIANPAINT', name: 'Asian Paints Ltd', sector: 'Consumer', exchange: 'NSE', price: 2550, peRatio: 50.0, intradayChangePercent: -2.4, week52High: 3422, beta: 0.74 },
  { symbol: 'SUNPHARMA.NS', displaySymbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', sector: 'Pharma', exchange: 'NSE', price: 1810, peRatio: 34.0, intradayChangePercent: 0.8, week52High: 1960, beta: 0.65 },
  { symbol: 'WIPRO.NS', displaySymbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT', exchange: 'NSE', price: 295, peRatio: 22.0, intradayChangePercent: 1.0, week52High: 320, beta: 1.08 },
  { symbol: 'HCLTECH.NS', displaySymbol: 'HCLTECH', name: 'HCL Technologies Ltd', sector: 'IT', exchange: 'NSE', price: 1840, peRatio: 24.0, intradayChangePercent: 0.7, week52High: 1982, beta: 1.04 },
  { symbol: 'TECHM.NS', displaySymbol: 'TECHM', name: 'Tech Mahindra Ltd', sector: 'IT', exchange: 'NSE', price: 1690, peRatio: 26.0, intradayChangePercent: -0.5, week52High: 1807, beta: 1.12 },
  { symbol: 'POWERGRID.NS', displaySymbol: 'POWERGRID', name: 'Power Grid Corporation of India Ltd', sector: 'Energy', exchange: 'NSE', price: 325, peRatio: 17.0, intradayChangePercent: 0.2, week52High: 366, beta: 0.88 },
  { symbol: 'NTPC.NS', displaySymbol: 'NTPC', name: 'NTPC Ltd', sector: 'Energy', exchange: 'NSE', price: 380, peRatio: 16.5, intradayChangePercent: 0.6, week52High: 448, beta: 0.98 },
  { symbol: 'ONGC.NS', displaySymbol: 'ONGC', name: 'Oil and Natural Gas Corporation Ltd', sector: 'Energy', exchange: 'NSE', price: 265, peRatio: 7.5, intradayChangePercent: -1.1, week52High: 345, beta: 1.08 },
  { symbol: 'COALINDIA.NS', displaySymbol: 'COALINDIA', name: 'Coal India Ltd', sector: 'Metals', exchange: 'NSE', price: 450, peRatio: 8.5, intradayChangePercent: 0.5, week52High: 544, beta: 0.98 },
  { symbol: 'ADANIENT.NS', displaySymbol: 'ADANIENT', name: 'Adani Enterprises Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 2480, peRatio: 70.0, intradayChangePercent: 8.6, week52High: 3743, beta: 1.62 },
  { symbol: 'ADANIPORTS.NS', displaySymbol: 'ADANIPORTS', name: 'Adani Ports and SEZ Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 1260, peRatio: 32.0, intradayChangePercent: 2.7, week52High: 1621, beta: 1.40 },
  { symbol: 'ULTRACEMCO.NS', displaySymbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 11200, peRatio: 36.0, intradayChangePercent: 0.4, week52High: 12145, beta: 0.96 },
  { symbol: 'NESTLEIND.NS', displaySymbol: 'NESTLEIND', name: 'Nestle India Ltd', sector: 'FMCG', exchange: 'NSE', price: 2280, peRatio: 65.0, intradayChangePercent: -0.8, week52High: 2778, beta: 0.60 },
  { symbol: 'GRASIM.NS', displaySymbol: 'GRASIM', name: 'Grasim Industries Ltd', sector: 'Chemicals', exchange: 'NSE', price: 2640, peRatio: 29.0, intradayChangePercent: 0.9, week52High: 2877, beta: 1.04 },
  { symbol: 'JSWSTEEL.NS', displaySymbol: 'JSWSTEEL', name: 'JSW Steel Ltd', sector: 'Metals', exchange: 'NSE', price: 960, peRatio: 18.0, intradayChangePercent: 1.6, week52High: 1063, beta: 1.38 },
  { symbol: 'HINDALCO.NS', displaySymbol: 'HINDALCO', name: 'Hindalco Industries Ltd', sector: 'Metals', exchange: 'NSE', price: 645, peRatio: 13.0, intradayChangePercent: 1.2, week52High: 772, beta: 1.34 },
  { symbol: 'CIPLA.NS', displaySymbol: 'CIPLA', name: 'Cipla Ltd', sector: 'Pharma', exchange: 'NSE', price: 1510, peRatio: 26.0, intradayChangePercent: -0.3, week52High: 1702, beta: 0.62 },
  { symbol: 'DRREDDY.NS', displaySymbol: 'DRREDDY', name: "Dr. Reddy's Laboratories Ltd", sector: 'Pharma', exchange: 'NSE', price: 1240, peRatio: 20.0, intradayChangePercent: 0.5, week52High: 1421, beta: 0.68 },
  { symbol: 'APOLLOHOSP.NS', displaySymbol: 'APOLLOHOSP', name: 'Apollo Hospitals Enterprise Ltd', sector: 'Pharma', exchange: 'NSE', price: 6900, peRatio: 62.0, intradayChangePercent: 1.7, week52High: 7545, beta: 0.84 },
  { symbol: 'EICHERMOT.NS', displaySymbol: 'EICHERMOT', name: 'Eicher Motors Ltd', sector: 'Auto', exchange: 'NSE', price: 4850, peRatio: 30.0, intradayChangePercent: 1.1, week52High: 5105, beta: 1.06 },
  { symbol: 'HEROMOTOCO.NS', displaySymbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', sector: 'Auto', exchange: 'NSE', price: 4620, peRatio: 21.0, intradayChangePercent: -1.2, week52High: 6246, beta: 0.94 },
  { symbol: 'M&M.NS', displaySymbol: 'M&M', name: 'Mahindra & Mahindra Ltd', sector: 'Auto', exchange: 'NSE', price: 2980, peRatio: 28.0, intradayChangePercent: 1.9, week52High: 3222, beta: 1.20 },
  { symbol: 'BRITANNIA.NS', displaySymbol: 'BRITANNIA', name: 'Britannia Industries Ltd', sector: 'FMCG', exchange: 'NSE', price: 5100, peRatio: 50.0, intradayChangePercent: -1.5, week52High: 6469, beta: 0.65 },
  { symbol: 'BPCL.NS', displaySymbol: 'BPCL', name: 'Bharat Petroleum Corporation Ltd', sector: 'Energy', exchange: 'NSE', price: 310, peRatio: 8.5, intradayChangePercent: 0.7, week52High: 376, beta: 1.12 },
  { symbol: 'INDUSINDBK.NS', displaySymbol: 'INDUSINDBK', name: 'IndusInd Bank Ltd', sector: 'Banking', exchange: 'NSE', price: 1020, peRatio: 11.0, intradayChangePercent: -3.5, week52High: 1694, beta: 1.45 },
  { symbol: 'DIVISLAB.NS', displaySymbol: 'DIVISLAB', name: "Divi's Laboratories Ltd", sector: 'Pharma', exchange: 'NSE', price: 5850, peRatio: 56.0, intradayChangePercent: 1.3, week52High: 6280, beta: 0.76 },
  { symbol: 'VBL.NS', displaySymbol: 'VBL', name: 'Varun Beverages Ltd', sector: 'FMCG', exchange: 'NSE', price: 610, peRatio: 64.0, intradayChangePercent: 2.1, week52High: 681, beta: 0.85 },

  { symbol: 'HAL.NS', displaySymbol: 'HAL', name: 'Hindustan Aeronautics Ltd', sector: 'Defence', exchange: 'NSE', price: 4350, peRatio: 38.0, intradayChangePercent: 2.8, week52High: 5674, beta: 1.32 },
  { symbol: 'BEL.NS', displaySymbol: 'BEL', name: 'Bharat Electronics Ltd', sector: 'Defence', exchange: 'NSE', price: 295, peRatio: 41.0, intradayChangePercent: 2.4, week52High: 340, beta: 1.28 },
  { symbol: 'MAZDOCK.NS', displaySymbol: 'MAZDOCK', name: 'Mazagon Dock Shipbuilders Ltd', sector: 'Defence', exchange: 'NSE', price: 2350, peRatio: 39.0, intradayChangePercent: 4.1, week52High: 2930, beta: 1.46 },
  { symbol: 'COCHINSHIP.NS', displaySymbol: 'COCHINSHIP', name: 'Cochin Shipyard Ltd', sector: 'Defence', exchange: 'NSE', price: 1540, peRatio: 44.0, intradayChangePercent: 3.6, week52High: 2979, beta: 1.52 },
  { symbol: 'BHEL.NS', displaySymbol: 'BHEL', name: 'Bharat Heavy Electricals Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 240, peRatio: 68.0, intradayChangePercent: -2.2, week52High: 335, beta: 1.48 },

  { symbol: 'IRCTC.NS', displaySymbol: 'IRCTC', name: 'Indian Railway Catering & Tourism Corp', sector: 'Infrastructure', exchange: 'NSE', price: 820, peRatio: 52.0, intradayChangePercent: 0.9, week52High: 1138, beta: 1.18 },
  { symbol: 'RVNL.NS', displaySymbol: 'RVNL', name: 'Rail Vikas Nigam Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 440, peRatio: 58.0, intradayChangePercent: 4.8, week52High: 647, beta: 1.54 },
  { symbol: 'IRFC.NS', displaySymbol: 'IRFC', name: 'Indian Railway Finance Corporation', sector: 'Banking', exchange: 'NSE', price: 150, peRatio: 29.0, intradayChangePercent: 2.2, week52High: 229, beta: 1.42 },

  { symbol: 'ZOMATO.NS', displaySymbol: 'ZOMATO', name: 'Zomato Ltd', sector: 'Tech & Platforms', exchange: 'NSE', price: 245, peRatio: 85.0, intradayChangePercent: 3.4, week52High: 304, beta: 1.38 },
  { symbol: 'JIOFIN.NS', displaySymbol: 'JIOFIN', name: 'Jio Financial Services Ltd', sector: 'Banking', exchange: 'NSE', price: 325, peRatio: 72.0, intradayChangePercent: 1.5, week52High: 394, beta: 1.36 },
  { symbol: 'SUZLON.NS', displaySymbol: 'SUZLON', name: 'Suzlon Energy Ltd', sector: 'Renewables', exchange: 'NSE', price: 64, peRatio: 65.0, intradayChangePercent: 9.8, week52High: 86, beta: 1.65 },
  { symbol: 'IREDA.NS', displaySymbol: 'IREDA', name: 'Indian Renewable Energy Dev Agency', sector: 'Renewables', exchange: 'NSE', price: 205, peRatio: 46.0, intradayChangePercent: 11.2, week52High: 310, beta: 1.68 },
  { symbol: 'NHPC.NS', displaySymbol: 'NHPC', name: 'NHPC Ltd', sector: 'Renewables', exchange: 'NSE', price: 84, peRatio: 23.0, intradayChangePercent: 1.1, week52High: 118, beta: 1.16 },
  { symbol: 'PFC.NS', displaySymbol: 'PFC', name: 'Power Finance Corporation Ltd', sector: 'Banking', exchange: 'NSE', price: 465, peRatio: 8.5, intradayChangePercent: 1.8, week52High: 580, beta: 1.38 },
  { symbol: 'RECLTD.NS', displaySymbol: 'RECLTD', name: 'REC Ltd', sector: 'Banking', exchange: 'NSE', price: 515, peRatio: 9.2, intradayChangePercent: 1.6, week52High: 654, beta: 1.40 },
  { symbol: 'DMART.NS', displaySymbol: 'DMART', name: 'Avenue Supermarts Ltd (DMart)', sector: 'Consumer', exchange: 'NSE', price: 3820, peRatio: 82.0, intradayChangePercent: -1.7, week52High: 5484, beta: 0.88 },
  { symbol: 'CUPID.NS', displaySymbol: 'CUPID', name: 'Cupid Ltd', sector: 'Pharma', exchange: 'NSE', price: 85, peRatio: 38.0, intradayChangePercent: 5.4, week52High: 142, beta: 1.24 },
  { symbol: 'PAYTM.NS', displaySymbol: 'PAYTM', name: 'One97 Communications Ltd (Paytm)', sector: 'Tech & Platforms', exchange: 'NSE', price: 890, peRatio: 74.0, intradayChangePercent: -2.8, week52High: 1063, beta: 1.52 },
  { symbol: 'NYKAA.NS', displaySymbol: 'NYKAA', name: 'FSN E-Commerce Ventures Ltd (Nykaa)', sector: 'Tech & Platforms', exchange: 'NSE', price: 175, peRatio: 95.0, intradayChangePercent: 0.8, week52High: 229, beta: 1.30 },
  { symbol: 'POLICYBZR.NS', displaySymbol: 'POLICYBZR', name: 'PB Fintech Ltd (Policybazaar)', sector: 'Tech & Platforms', exchange: 'NSE', price: 1850, peRatio: 90.0, intradayChangePercent: 2.5, week52High: 2247, beta: 1.34 },
  { symbol: 'CDSL.NS', displaySymbol: 'CDSL', name: 'Central Depository Services Ltd', sector: 'Banking', exchange: 'NSE', price: 1620, peRatio: 56.0, intradayChangePercent: 3.9, week52High: 1989, beta: 1.32 },
  { symbol: 'BSE.NS', displaySymbol: 'BSE', name: 'BSE Ltd', sector: 'Banking', exchange: 'NSE', price: 4850, peRatio: 62.0, intradayChangePercent: 4.5, week52High: 5010, beta: 1.44 },
  { symbol: 'ANGELONE.NS', displaySymbol: 'ANGELONE', name: 'Angel One Ltd', sector: 'Banking', exchange: 'NSE', price: 2850, peRatio: 22.0, intradayChangePercent: -1.9, week52High: 3896, beta: 1.46 },
  { symbol: 'MOTHERSON.NS', displaySymbol: 'MOTHERSON', name: 'Samvardhana Motherson International Ltd', sector: 'Auto', exchange: 'NSE', price: 168, peRatio: 28.0, intradayChangePercent: 0.7, week52High: 217, beta: 1.26 },
  { symbol: 'DIXON.NS', displaySymbol: 'DIXON', name: 'Dixon Technologies India Ltd', sector: 'Consumer', exchange: 'NSE', price: 15800, peRatio: 112.0, intradayChangePercent: 2.9, week52High: 19149, beta: 1.36 },
  { symbol: 'POLYCAB.NS', displaySymbol: 'POLYCAB', name: 'Polycab India Ltd', sector: 'Infrastructure', exchange: 'NSE', price: 6900, peRatio: 49.0, intradayChangePercent: 1.3, week52High: 7605, beta: 1.22 },
  { symbol: 'DLF.NS', displaySymbol: 'DLF', name: 'DLF Ltd', sector: 'Real Estate', exchange: 'NSE', price: 815, peRatio: 48.0, intradayChangePercent: 1.1, week52High: 967, beta: 1.28 },
  { symbol: 'GODREJPROP.NS', displaySymbol: 'GODREJPROP', name: 'Godrej Properties Ltd', sector: 'Real Estate', exchange: 'NSE', price: 2780, peRatio: 54.0, intradayChangePercent: -1.6, week52High: 3402, beta: 1.35 },
];

export function searchStocks(query: string, limit = 6): NSEStock[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const matched = NSE_STOCKS.filter((stock) => {
    const sym = stock.displaySymbol.toLowerCase();
    const name = stock.name.toLowerCase();
    const fullSym = stock.symbol.toLowerCase();
    const sec = stock.sector.toLowerCase();

    return sym.includes(q) || name.includes(q) || fullSym.includes(q) || sec.includes(q);
  });

  return matched
    .sort((a, b) => {
      const aSym = a.displaySymbol.toLowerCase();
      const bSym = b.displaySymbol.toLowerCase();
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();

      if (aSym === q && bSym !== q) return -1;
      if (bSym === q && aSym !== q) return 1;

      const aSymStarts = aSym.startsWith(q);
      const bSymStarts = bSym.startsWith(q);
      if (aSymStarts && !bSymStarts) return -1;
      if (!aSymStarts && bSymStarts) return 1;

      const aNameStarts = aName.startsWith(q);
      const bNameStarts = bName.startsWith(q);
      if (aNameStarts && !bNameStarts) return -1;
      if (!aNameStarts && bNameStarts) return 1;

      return aSym.localeCompare(bSym);
    })
    .slice(0, limit);
}

export const NSE_BASELINE_PRICES: Record<string, number> = Object.fromEntries(
  NSE_STOCKS.map((s) => [s.displaySymbol, s.price])
);

export function getBaselinePrice(symbol: string): number {
  const clean = (symbol || '')
    .trim()
    .toUpperCase()
    .replace(/\.(NS|BO|BSE)$/i, '');
  return NSE_BASELINE_PRICES[clean] ?? 1250;
}

export function getStockMarketSnapshot(symbol: string): {
  price: number;
  peRatio: number;
  intradayChangePercent: number;
  week52High: number;
  beta: number;
  sector: string;
} {
  const clean = (symbol || '')
    .trim()
    .toUpperCase()
    .replace(/\.(NS|BO|BSE)$/i, '');
  const found = NSE_STOCKS.find((s) => s.displaySymbol.toUpperCase() === clean);
  if (found) {
    return {
      price: found.price,
      peRatio: found.peRatio,
      intradayChangePercent: found.intradayChangePercent,
      week52High: found.week52High,
      beta: found.beta,
      sector: found.sector,
    };
  }
  return {
    price: 1250,
    peRatio: 22.0,
    intradayChangePercent: 0,
    week52High: 1450,
    beta: 1.0,
    sector: 'Diversified',
  };
}
