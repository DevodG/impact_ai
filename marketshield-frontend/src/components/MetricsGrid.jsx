import { motion } from 'framer-motion';
import { Building2, Brain, Zap, Target } from 'lucide-react';
import { useAnalysisStore } from '../stores/useAnalysisStore';
import { formatVolume } from '../utils/formatters';
import { resolveEntities } from '../utils/entityResolver';
import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// ─── Last-resort: extract the most likely entity name from raw headline text ──
// Strips common financial verbs/prepositions and returns the first meaningful
// capitalized phrase (2+ words) or single capitalized word.
function extractRawEntity(headline) {
  if (!headline) return null;

  // Remove common noise words
  const noise = new Set([
    'the','a','an','is','are','was','were','will','would','could','should',
    'has','have','had','be','been','being','do','does','did','may','might',
    'shall','can','to','of','in','on','at','by','for','with','from','into',
    'about','after','before','during','through','over','under','between',
    'and','or','but','if','as','so','yet','nor','not','no','up','down',
    'its','it','this','that','these','those','their','they','we','our',
    'stock','stocks','share','shares','market','price','percent','per',
    'cent','drop','rise','fall','gain','surge','crash','rally','hit',
    'report','reports','says','said','amid','after','following','due',
    'amid','news','latest','today','week','month','year','quarter',
    'q1','q2','q3','q4','fy','fy25','fy26','2024','2025','2026',
    'rs','inr','usd','crore','lakh','billion','million','trillion',
  ]);

  // Split into words, keep capitalised ones that aren't noise
  const words = headline.split(/\s+/);
  const meaningful = [];

  for (const w of words) {
    const clean = w.replace(/[^a-zA-Z0-9&.'-]/g, '');
    if (!clean) continue;
    const lower = clean.toLowerCase();
    if (noise.has(lower)) continue;
    // Keep if starts with uppercase OR is an all-caps ticker (2-6 chars)
    if (/^[A-Z]/.test(clean) || /^[A-Z]{2,6}$/.test(clean)) {
      meaningful.push(clean);
    }
  }

  if (!meaningful.length) return null;

  // Try to build a 2-word phrase (more descriptive)
  if (meaningful.length >= 2) return meaningful.slice(0, 2).join(' ');
  return meaningful[0];
}

// ─── Shared UI ────────────────────────────────────────────────────────────────
const Row = ({ label, value, highlight }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
    <span className="text-xs text-navy-500">{label}</span>
    <span className={`text-sm font-semibold ${highlight || 'text-white'}`}>{value ?? '—'}</span>
  </div>
);

const Card = ({ title, icon: Icon, iconColor, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.35 }}
    className="bg-navy-900/50 border border-white/5 rounded-2xl overflow-hidden"
  >
    <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-navy-800/80">
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <span className="text-sm font-semibold text-white">{title}</span>
    </div>
    <div className="px-5 py-1">{children}</div>
  </motion.div>
);

const ScoreBar = ({ value, color }) => (
  <div className="mt-1 h-1 w-full bg-navy-700/50 rounded-full overflow-hidden">
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${Math.min(Math.abs(value) * 100, 100)}%` }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`h-full rounded-full ${color}`}
    />
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
export default function MetricsGrid() {
  const { analysis } = useAnalysisStore();
  const [liveData, setLiveData] = useState(null);
  const [loadingLive, setLoadingLive] = useState(false);

  useEffect(() => {
    if (!analysis) { setLiveData(null); return; }

    // Priority 1: backend entities
    // Priority 2: frontend entity map (entityResolver)
    // Priority 3: raw headline extraction (display only, no market fetch)
    const backendEntities = analysis.entities?.companies || [];
    const resolvedEntities = backendEntities.length > 0
      ? backendEntities
      : resolveEntities(analysis.headline || '');

    const first = resolvedEntities[0];

    // Build the symbol to fetch
    let symbol = null;
    if (first?.symbol) {
      symbol = first.symbol;
    } else if (first?.ticker) {
      const t = first.ticker;
      if (t.includes(':')) symbol = t;
      else if (t.endsWith('.NS')) symbol = `NSE:${t.replace('.NS', '')}`;
      else if (t.endsWith('.BO')) symbol = `BSE:${t.replace('.BO', '')}`;
      else if (['BTC-USD','ETH-USD','BNB-USD'].includes(t)) symbol = t;
      else symbol = `NASDAQ:${t}`;
    }

    if (!symbol) {
      // No known entity — use backend market_data if available, else null
      const backendMkt = Object.values(analysis.market_data || {})[0] || null;
      setLiveData(backendMkt ? { fromBackend: true, ...backendMkt } : null);
      return;
    }

    setLoadingLive(true);
    axios.get(`${API_BASE}/market/${symbol}`)
      .then(res => {
        if (res.data.success) setLiveData(res.data.data);
        else throw new Error('no data');
      })
      .catch(() => {
        const backendMkt = Object.values(analysis.market_data || {})[0] || null;
        setLiveData(backendMkt ? { fromBackend: true, ...backendMkt } : null);
      })
      .finally(() => setLoadingLive(false));
  }, [analysis]);

  if (!analysis) return null;

  // ── Resolve entity for display ──────────────────────────────────────────────
  const backendEntities = analysis.entities?.companies || [];
  const resolvedEntities = backendEntities.length > 0
    ? backendEntities
    : resolveEntities(analysis.headline || '');
  const first = resolvedEntities[0] || {};

  // If still no entity name, extract from raw headline text
  const rawExtracted = extractRawEntity(analysis.headline || '');

  const a = analysis.analysis || {};
  const sent = a.sentiment || {};
  const fake = a.fake_news_detection || {};
  const event = a.event || {};

  // ── Build display values ────────────────────────────────────────────────────
  const cur = liveData?.currency === 'INR' ? '₹' : '$';

  const companyName =
    liveData?.name ||
    first.name ||
    rawExtracted ||
    '—';

  const ticker =
    liveData?.ticker ||
    first.ticker ||
    (rawExtracted ? rawExtracted.toUpperCase().replace(/\s+/g, '') : '—');

  const exchange = liveData?.exchange || (first.symbol?.split(':')[0]) || '—';

  const confidence = first.confidence
    ? `${Math.round(first.confidence * 100)}%`
    : rawExtracted && !first.name ? 'Extracted' : '—';

  const price = loadingLive
    ? 'Loading…'
    : liveData?.price != null
    ? `${cur}${liveData.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '—';

  const changeVal = liveData?.changePercent ?? liveData?.change ?? null;
  const changeStr = loadingLive
    ? 'Loading…'
    : changeVal != null
    ? `${changeVal >= 0 ? '+' : ''}${changeVal.toFixed(2)}%`
    : '—';
  const changeColor = changeVal != null
    ? changeVal >= 0 ? 'text-success' : 'text-danger'
    : 'text-white';

  const volume = loadingLive
    ? 'Loading…'
    : liveData?.volume != null
    ? formatVolume(liveData.volume)
    : '—';

  const marketCap = liveData?.marketCap
    ? `${cur}${(liveData.marketCap / 1e9).toFixed(1)}B`
    : '—';

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div>
      <p className="section-label mb-4">Detailed Analysis</p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

        {/* ENTITY & MARKET */}
        <Card title="Entity & Market" icon={Building2} iconColor="text-accent-400" delay={0}>
          <Row label="Company"    value={companyName} />
          <Row label="Ticker"     value={ticker} />
          <Row label="Exchange"   value={exchange} />
          <Row label="Confidence" value={confidence} />
          <Row label="Price"      value={price} />
          <Row label="Change"     value={changeStr} highlight={changeColor} />
          <Row label="Volume"     value={volume} />
          <Row label="Market Cap" value={marketCap} />
        </Card>

        {/* SENTIMENT */}
        <Card title="Sentiment" icon={Brain} iconColor="text-purple-400" delay={0.06}>
          <Row label="Label"      value={sent.label} />
          <Row
            label="Score"
            value={`${Math.round(Math.abs(sent.score || 0) * 100)}%`}
            highlight={sent.score >= 0 ? 'text-success' : 'text-danger'}
          />
          <div className="py-2">
            <ScoreBar value={sent.score || 0} color={sent.score >= 0 ? 'bg-success' : 'bg-danger'} />
          </div>
          <Row label="Confidence" value={`${Math.round((sent.confidence || 0) * 100)}%`} />
          <Row label="Fake Label" value={fake.label} />
          <Row
            label="Fake Prob."
            value={`${Math.round((fake.fake_probability || 0) * 100)}%`}
            highlight={
              (fake.fake_probability || 0) > 0.5 ? 'text-danger' :
              (fake.fake_probability || 0) > 0.3 ? 'text-warning' : 'text-success'
            }
          />
          <Row label="Real Prob." value={`${Math.round((fake.real_probability || 0) * 100)}%`} />
        </Card>

        {/* EVENT */}
        <Card title="Event Detection" icon={Zap} iconColor="text-warning" delay={0.12}>
          <Row label="Event Type"  value={(event.type || 'general').replace(/_/g, ' ').toUpperCase()} />
          <Row label="Confidence"  value={`${Math.round((event.confidence || 0) * 100)}%`} />
          <Row label="Impact"      value={a.market_impact?.estimated_impact} />
          <Row label="Affected"    value={`${a.market_impact?.affected_companies || 0} companies`} />
          <Row label="Entities"    value={`${a.entities_detected || 0} detected`} />
        </Card>

        {/* RISK & SIGNAL */}
        <Card title="Risk & Signal" icon={Target} iconColor="text-danger" delay={0.18}>
          <Row
            label="Risk Level"
            value={analysis.risk_score}
            highlight={
              analysis.risk_score === 'HIGH' ? 'text-danger' :
              analysis.risk_score === 'MEDIUM' ? 'text-warning' : 'text-success'
            }
          />
          <Row label="Risk Score" value={`${Math.round((analysis.risk_score_raw || 0) * 100)}%`} />
          <div className="py-2">
            <ScoreBar
              value={analysis.risk_score_raw || 0}
              color={
                analysis.risk_score === 'HIGH' ? 'bg-danger' :
                analysis.risk_score === 'MEDIUM' ? 'bg-warning' : 'bg-success'
              }
            />
          </div>
          <Row
            label="Signal"
            value={analysis.trading_signal}
            highlight={
              analysis.trading_signal === 'BUY' ? 'text-success' :
              analysis.trading_signal === 'SELL' ? 'text-danger' : 'text-warning'
            }
          />
          <Row label="Analysis ID" value={`#${analysis.analysis_id}`} />
          <Row label="Time"        value={new Date(analysis.created_at).toLocaleTimeString()} />
        </Card>

      </div>
    </div>
  );
}
