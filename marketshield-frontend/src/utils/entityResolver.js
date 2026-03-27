/**
 * Frontend entity resolver — used as fallback when backend detects no entities.
 * Maps company name keywords → { name, ticker, symbol }
 * ticker = yfinance format, symbol = our EXCHANGE:TICKER format
 */

const ENTITY_MAP = [
  // ── Adani Group ──────────────────────────────────────────────
  { keywords: ['adani gas', 'adani total gas'],  name: 'Adani Total Gas',       ticker: 'ATGL.NS',       symbol: 'NSE:ATGL' },
  { keywords: ['adani green'],                   name: 'Adani Green Energy',    ticker: 'ADANIGREEN.NS', symbol: 'NSE:ADANIGREEN' },
  { keywords: ['adani ports', 'adani port'],     name: 'Adani Ports',           ticker: 'ADANIPORTS.NS', symbol: 'NSE:ADANIPORTS' },
  { keywords: ['adani power'],                   name: 'Adani Power',           ticker: 'ADANIPOWER.NS', symbol: 'NSE:ADANIPOWER' },
  { keywords: ['adani enterprises', 'adani ent'],name: 'Adani Enterprises',     ticker: 'ADANIENT.NS',   symbol: 'NSE:ADANIENT' },
  { keywords: ['adani wilmar'],                  name: 'Adani Wilmar',          ticker: 'AWL.NS',        symbol: 'NSE:AWL' },
  { keywords: ['adani transmission'],            name: 'Adani Transmission',    ticker: 'ADANITRANS.NS', symbol: 'NSE:ADANITRANS' },
  { keywords: ['adani'],                         name: 'Adani Enterprises',     ticker: 'ADANIENT.NS',   symbol: 'NSE:ADANIENT' },

  // ── Tata Group ───────────────────────────────────────────────
  { keywords: ['tata motors'],                   name: 'Tata Motors',           ticker: 'TATAMOTORS.NS', symbol: 'NSE:TATAMOTORS' },
  { keywords: ['tata steel'],                    name: 'Tata Steel',            ticker: 'TATASTEEL.NS',  symbol: 'NSE:TATASTEEL' },
  { keywords: ['tata power'],                    name: 'Tata Power',            ticker: 'TATAPOWER.NS',  symbol: 'NSE:TATAPOWER' },
  { keywords: ['tata consultancy', 'tcs'],       name: 'Tata Consultancy Services', ticker: 'TCS.NS',   symbol: 'NSE:TCS' },
  { keywords: ['titan'],                         name: 'Titan Company',         ticker: 'TITAN.NS',      symbol: 'NSE:TITAN' },
  { keywords: ['tata consumer'],                 name: 'Tata Consumer Products',ticker: 'TATACONSUM.NS', symbol: 'NSE:TATACONSUM' },
  { keywords: ['tata'],                          name: 'Tata Motors',           ticker: 'TATAMOTORS.NS', symbol: 'NSE:TATAMOTORS' },

  // ── Reliance ─────────────────────────────────────────────────
  { keywords: ['reliance jio', 'jio'],           name: 'Reliance Industries',   ticker: 'RELIANCE.NS',   symbol: 'NSE:RELIANCE' },
  { keywords: ['reliance retail'],               name: 'Reliance Industries',   ticker: 'RELIANCE.NS',   symbol: 'NSE:RELIANCE' },
  { keywords: ['reliance'],                      name: 'Reliance Industries',   ticker: 'RELIANCE.NS',   symbol: 'NSE:RELIANCE' },

  // ── Banking & Finance ─────────────────────────────────────────
  { keywords: ['hdfc bank', 'hdfcbank'],         name: 'HDFC Bank',             ticker: 'HDFCBANK.NS',   symbol: 'NSE:HDFCBANK' },
  { keywords: ['hdfc life'],                     name: 'HDFC Life',             ticker: 'HDFCLIFE.NS',   symbol: 'NSE:HDFCLIFE' },
  { keywords: ['hdfc'],                          name: 'HDFC Bank',             ticker: 'HDFCBANK.NS',   symbol: 'NSE:HDFCBANK' },
  { keywords: ['icici bank', 'icicibank'],       name: 'ICICI Bank',            ticker: 'ICICIBANK.NS',  symbol: 'NSE:ICICIBANK' },
  { keywords: ['icici prudential'],              name: 'ICICI Prudential',      ticker: 'ICICIPRULI.NS', symbol: 'NSE:ICICIPRULI' },
  { keywords: ['icici'],                         name: 'ICICI Bank',            ticker: 'ICICIBANK.NS',  symbol: 'NSE:ICICIBANK' },
  { keywords: ['kotak mahindra', 'kotak bank', 'kotak'], name: 'Kotak Mahindra Bank', ticker: 'KOTAKBANK.NS', symbol: 'NSE:KOTAKBANK' },
  { keywords: ['axis bank', 'axisbank'],         name: 'Axis Bank',             ticker: 'AXISBANK.NS',   symbol: 'NSE:AXISBANK' },
  { keywords: ['sbi', 'state bank'],             name: 'State Bank of India',   ticker: 'SBIN.NS',       symbol: 'NSE:SBIN' },
  { keywords: ['bajaj finance'],                 name: 'Bajaj Finance',         ticker: 'BAJFINANCE.NS', symbol: 'NSE:BAJFINANCE' },
  { keywords: ['bajaj finserv'],                 name: 'Bajaj Finserv',         ticker: 'BAJAJFINSV.NS', symbol: 'NSE:BAJAJFINSV' },
  { keywords: ['bajaj auto'],                    name: 'Bajaj Auto',            ticker: 'BAJAJ-AUTO.NS', symbol: 'NSE:BAJAJ-AUTO' },
  { keywords: ['bajaj'],                         name: 'Bajaj Finance',         ticker: 'BAJFINANCE.NS', symbol: 'NSE:BAJFINANCE' },
  { keywords: ['paytm', 'one97'],                name: 'Paytm',                 ticker: 'PAYTM.NS',      symbol: 'NSE:PAYTM' },

  // ── IT / Tech ─────────────────────────────────────────────────
  { keywords: ['infosys', 'infy'],               name: 'Infosys',               ticker: 'INFY.NS',       symbol: 'NSE:INFY' },
  { keywords: ['wipro'],                         name: 'Wipro',                 ticker: 'WIPRO.NS',      symbol: 'NSE:WIPRO' },
  { keywords: ['hcl tech', 'hcltech'],           name: 'HCL Technologies',      ticker: 'HCLTECH.NS',    symbol: 'NSE:HCLTECH' },
  { keywords: ['tech mahindra'],                 name: 'Tech Mahindra',         ticker: 'TECHM.NS',      symbol: 'NSE:TECHM' },

  // ── Auto ──────────────────────────────────────────────────────
  { keywords: ['maruti suzuki', 'maruti'],       name: 'Maruti Suzuki',         ticker: 'MARUTI.NS',     symbol: 'NSE:MARUTI' },
  { keywords: ['mahindra', 'm&m'],               name: 'Mahindra & Mahindra',   ticker: 'M&M.NS',        symbol: 'NSE:M&M' },
  { keywords: ['hero motocorp', 'hero moto'],    name: 'Hero MotoCorp',         ticker: 'HEROMOTOCO.NS', symbol: 'NSE:HEROMOTOCO' },
  { keywords: ['eicher motors', 'royal enfield'],name: 'Eicher Motors',         ticker: 'EICHERMOT.NS',  symbol: 'NSE:EICHERMOT' },

  // ── Pharma ────────────────────────────────────────────────────
  { keywords: ['sun pharma', 'sun pharmaceutical'], name: 'Sun Pharmaceutical', ticker: 'SUNPHARMA.NS',  symbol: 'NSE:SUNPHARMA' },
  { keywords: ['dr reddy', "dr. reddy"],         name: "Dr. Reddy's",           ticker: 'DRREDDY.NS',    symbol: 'NSE:DRREDDY' },
  { keywords: ['cipla'],                         name: 'Cipla',                 ticker: 'CIPLA.NS',      symbol: 'NSE:CIPLA' },
  { keywords: ['divis lab'],                     name: "Divi's Laboratories",   ticker: 'DIVISLAB.NS',   symbol: 'NSE:DIVISLAB' },

  // ── Energy / Oil ──────────────────────────────────────────────
  { keywords: ['ongc'],                          name: 'ONGC',                  ticker: 'ONGC.NS',       symbol: 'NSE:ONGC' },
  { keywords: ['ntpc'],                          name: 'NTPC',                  ticker: 'NTPC.NS',       symbol: 'NSE:NTPC' },
  { keywords: ['power grid'],                    name: 'Power Grid Corp',       ticker: 'POWERGRID.NS',  symbol: 'NSE:POWERGRID' },
  { keywords: ['coal india'],                    name: 'Coal India',            ticker: 'COALINDIA.NS',  symbol: 'NSE:COALINDIA' },
  { keywords: ['ioc', 'indian oil'],             name: 'Indian Oil Corp',       ticker: 'IOC.NS',        symbol: 'NSE:IOC' },
  { keywords: ['bpcl'],                          name: 'BPCL',                  ticker: 'BPCL.NS',       symbol: 'NSE:BPCL' },

  // ── Telecom ───────────────────────────────────────────────────
  { keywords: ['bharti airtel', 'airtel'],       name: 'Bharti Airtel',         ticker: 'BHARTIARTL.NS', symbol: 'NSE:BHARTIARTL' },
  { keywords: ['vodafone idea', 'vi '],          name: 'Vodafone Idea',         ticker: 'IDEA.NS',       symbol: 'NSE:IDEA' },

  // ── FMCG ──────────────────────────────────────────────────────
  { keywords: ['hindustan unilever', 'hul'],     name: 'Hindustan Unilever',    ticker: 'HINDUNILVR.NS', symbol: 'NSE:HINDUNILVR' },
  { keywords: ['itc'],                           name: 'ITC Limited',           ticker: 'ITC.NS',        symbol: 'NSE:ITC' },
  { keywords: ['nestle'],                        name: 'Nestle India',          ticker: 'NESTLEIND.NS',  symbol: 'NSE:NESTLEIND' },
  { keywords: ['asian paints'],                  name: 'Asian Paints',          ticker: 'ASIANPAINT.NS', symbol: 'NSE:ASIANPAINT' },

  // ── Infra / Others ────────────────────────────────────────────
  { keywords: ['larsen', 'l&t'],                 name: 'Larsen & Toubro',       ticker: 'LT.NS',         symbol: 'NSE:LT' },
  { keywords: ['ultratech cement'],              name: 'UltraTech Cement',      ticker: 'ULTRACEMCO.NS', symbol: 'NSE:ULTRACEMCO' },
  { keywords: ['grasim'],                        name: 'Grasim Industries',     ticker: 'GRASIM.NS',     symbol: 'NSE:GRASIM' },
  { keywords: ['hindalco'],                      name: 'Hindalco Industries',   ticker: 'HINDALCO.NS',   symbol: 'NSE:HINDALCO' },
  { keywords: ['jsw steel'],                     name: 'JSW Steel',             ticker: 'JSWSTEEL.NS',   symbol: 'NSE:JSWSTEEL' },
  { keywords: ['indusind bank'],                 name: 'IndusInd Bank',         ticker: 'INDUSINDBK.NS', symbol: 'NSE:INDUSINDBK' },
  { keywords: ['zomato'],                        name: 'Zomato',                ticker: 'ZOMATO.NS',     symbol: 'NSE:ZOMATO' },
  { keywords: ['nykaa', 'fss'],                  name: 'Nykaa',                 ticker: 'NYKAA.NS',      symbol: 'NSE:NYKAA' },

  // ── US Stocks ─────────────────────────────────────────────────
  { keywords: ['apple', 'aapl'],                 name: 'Apple Inc.',            ticker: 'AAPL',          symbol: 'NASDAQ:AAPL' },
  { keywords: ['tesla'],                         name: 'Tesla Inc.',            ticker: 'TSLA',          symbol: 'NASDAQ:TSLA' },
  { keywords: ['microsoft', 'msft'],             name: 'Microsoft',             ticker: 'MSFT',          symbol: 'NASDAQ:MSFT' },
  { keywords: ['google', 'alphabet', 'googl'],   name: 'Alphabet Inc.',         ticker: 'GOOGL',         symbol: 'NASDAQ:GOOGL' },
  { keywords: ['amazon', 'amzn'],                name: 'Amazon',                ticker: 'AMZN',          symbol: 'NASDAQ:AMZN' },
  { keywords: ['meta', 'facebook'],              name: 'Meta Platforms',        ticker: 'META',          symbol: 'NASDAQ:META' },
  { keywords: ['nvidia', 'nvda'],                name: 'NVIDIA',                ticker: 'NVDA',          symbol: 'NASDAQ:NVDA' },
  { keywords: ['netflix', 'nflx'],               name: 'Netflix',               ticker: 'NFLX',          symbol: 'NASDAQ:NFLX' },

  // ── Crypto ────────────────────────────────────────────────────
  { keywords: ['bitcoin', 'btc'],                name: 'Bitcoin',               ticker: 'BTC-USD',       symbol: 'BTC-USD' },
  { keywords: ['ethereum', 'eth'],               name: 'Ethereum',              ticker: 'ETH-USD',       symbol: 'ETH-USD' },
];

/**
 * Resolve entities from a headline string.
 * Returns array of { name, ticker, symbol, confidence }
 */
export function resolveEntities(headline) {
  if (!headline) return [];
  const lower = headline.toLowerCase();
  const found = [];
  const seenTickers = new Set();

  for (const entry of ENTITY_MAP) {
    if (entry.keywords.some(kw => lower.includes(kw))) {
      if (!seenTickers.has(entry.ticker)) {
        seenTickers.add(entry.ticker);
        found.push({
          name:       entry.name,
          ticker:     entry.ticker,
          symbol:     entry.symbol,
          confidence: 0.88,
        });
      }
    }
  }

  return found;
}
