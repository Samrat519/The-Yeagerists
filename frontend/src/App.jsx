import { useState } from 'react';
import {
  Activity,
  Filter,
  Search,
  Cpu,
  Globe,
  GitBranch,
  CheckCircle,
  ChevronRight,
  BookOpen,
  Zap,
  BarChart2,
  Radio,
  Layers,
  Target,
  TrendingDown,
  Shuffle,
  Star
} from 'lucide-react';
import './App.css';

const PIPELINE_STEPS = [
  {
    id: 'raw',
    label: 'Raw Light Curve',
    tag: 'INPUT',
    color: 'var(--neon-cyan)',
    icon: <Activity size={18} />
  },
  {
    id: 'denoising',
    label: 'SG Filter',
    tag: 'STEP 1',
    color: 'var(--neon-purple)',
    icon: <Filter size={18} />
  },
  {
    id: 'localization',
    label: 'Wavelet Dip',
    tag: 'STEP 2',
    color: 'var(--neon-amber)',
    icon: <Radio size={18} />
  },
  {
    id: 'features',
    label: 'Features',
    tag: 'STEP 3',
    color: 'var(--neon-emerald)',
    icon: <Cpu size={18} />
  },
  {
    id: 'atmosphere',
    label: 'Spectroscopy',
    tag: 'EXTRA',
    color: '#60a5fa',
    icon: <Globe size={18} />
  },
  {
    id: 'classification',
    label: 'Random Forest',
    tag: 'STEP 4',
    color: 'var(--neon-rose)',
    icon: <GitBranch size={18} />
  },
  {
    id: 'output',
    label: 'Prediction',
    tag: 'OUTPUT',
    color: 'var(--neon-emerald)',
    icon: <CheckCircle size={18} />
  }
];

const FEATURES = [
  {
    id: 'depth',
    name: 'Maximum Depth',
    cite: 'cite: 15',
    icon: <TrendingDown size={16} />,
    color: 'var(--neon-cyan)',
    desc: 'The maximum fractional decrease in stellar flux during the transit event. Directly related to the square of the planet-to-star radius ratio (Rp/Rs)².'
  },
  {
    id: 'duration',
    name: 'Transit Duration',
    cite: 'cite: 16',
    icon: <BarChart2 size={16} />,
    color: 'var(--neon-purple)',
    desc: 'Total time elapsed from the first contact (ingress start) to the last contact (egress end). Depends on orbital velocity and impact parameter.'
  },
  {
    id: 'symmetry',
    name: 'Ingress / Egress Ratio',
    cite: 'cite: 17',
    icon: <Shuffle size={16} />,
    color: 'var(--neon-amber)',
    desc: 'Ratio of ingress slope to egress slope. Symmetric transits suggest full planetary disks; asymmetric profiles indicate star spots or grazing eclipses.'
  },
  {
    id: 'wavelet',
    name: 'Wavelet Peak Power',
    cite: 'cite: 18',
    icon: <Radio size={16} />,
    color: 'var(--neon-emerald)',
    desc: 'Peak energy of the Mexican-hat (Ricker) wavelet convolution at the transit frequency scale. High peak power correlates with a coherent, repeating signal.'
  },
  {
    id: 'snr',
    name: 'Signal-to-Noise Ratio',
    cite: 'cite: 19',
    icon: <Activity size={16} />,
    color: 'var(--neon-rose)',
    desc: 'Transit depth divided by the standard deviation of the out-of-transit baseline flux. Minimum threshold of 3σ required for a reliable detection.'
  }
];

const TREE_NODES = [
  {
    id: 'root',
    question: 'Transit Depth > 3σ threshold?',
    level: 0,
    yes: 'flat',
    no: 'noise'
  },
  {
    id: 'flat',
    question: 'Flatness Index > 0.4\n(U-shape bottom)?',
    level: 1,
    yes: 'symm_u',
    no: 'symm_v'
  },
  {
    id: 'noise',
    label: 'Stellar Noise\n/ No Transit',
    level: 1,
    terminal: true,
    color: 'var(--text-muted)'
  },
  {
    id: 'symm_u',
    question: 'Ingress/Egress\nSymmetry ≈ 1.0?',
    level: 2,
    yes: 'exoplanet',
    no: 'spot_u'
  },
  {
    id: 'symm_v',
    question: 'Ingress/Egress\nSymmetry ≈ 1.0?',
    level: 2,
    yes: 'binary',
    no: 'spot_v'
  },
  {
    id: 'exoplanet',
    label: '🌍 Exoplanet\n(U-Shape Base)',
    level: 3,
    terminal: true,
    color: 'var(--neon-emerald)',
    cite: 'cite: 6'
  },
  {
    id: 'spot_u',
    label: '☀ Active Star\nSpot',
    level: 3,
    terminal: true,
    color: 'var(--neon-amber)'
  },
  {
    id: 'binary',
    label: '⭐ Binary Star\n(V-Shape Base)',
    level: 3,
    terminal: true,
    color: 'var(--neon-rose)',
    cite: 'cite: 5'
  },
  {
    id: 'spot_v',
    label: '☀ Active Star\nSpot',
    level: 3,
    terminal: true,
    color: 'var(--neon-amber)'
  }
];

const GASES = [
  { name: 'Water Vapor (H₂O)', wavelengths: '1.4 μm, 1.9 μm, 2.7 μm', color: '#60a5fa' },
  { name: 'Carbon Dioxide (CO₂)', wavelengths: '2.0 μm, 4.3 μm', color: 'var(--neon-rose)' },
  { name: 'Methane (CH₄)', wavelengths: '2.3 μm, 3.3 μm', color: 'var(--neon-amber)' },
  { name: 'Sodium (Na)', wavelengths: '0.589 μm (doublet)', color: 'var(--neon-purple)' },
  { name: 'Nitrogen (N₂)', wavelengths: '0.337 μm (UV)', color: 'var(--neon-cyan)' }
];

export default function App() {
  const [activeStep, setActiveStep] = useState('raw');
  const [activeFeature, setActiveFeature] = useState(null);
  const [activeNode, setActiveNode] = useState(null);

  return (
    <div className="app-wrap">
      {/* Starfield background decoration */}
      <div className="starfield" aria-hidden="true">
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              top: `${Math.abs(Math.sin(i * 37.7)) * 100}%`,
              left: `${Math.abs(Math.cos(i * 23.1)) * 100}%`,
              animationDelay: `${(i * 0.4) % 5}s`,
              width: i % 7 === 0 ? '3px' : i % 3 === 0 ? '2px' : '1px',
              height: i % 7 === 0 ? '3px' : i % 3 === 0 ? '2px' : '1px',
              opacity: 0.2 + (i % 5) * 0.1
            }}
          />
        ))}
      </div>

      <div className="container">
        {/* ── HEADER ─────────────────────────────────────────────── */}
        <header className="app-header">
          <div className="header-eyebrow">
            <Star size={12} />
            <span>Stellar Photometry Pipeline</span>
          </div>
          <h1 className="header-title">
            Exoplanet Detection Architecture
          </h1>
          <p className="header-subtitle">
            From Light Curve to Classification
          </p>
          <p className="header-desc">
            A complete signal-processing pipeline that transforms noisy stellar photometry data
            into a confident planetary detection — from raw flux to machine-learning classification.
          </p>
        </header>

        {/* ── FLOW NAVIGATOR ─────────────────────────────────────── */}
        <nav className="flow-navigator glass" aria-label="Pipeline steps">
          {PIPELINE_STEPS.map((step, i) => (
            <div key={step.id} className="flow-node-wrapper">
              <button
                id={`nav-${step.id}`}
                className={`flow-step-node ${activeStep === step.id ? 'active' : ''}`}
                style={{ '--step-color': step.color }}
                onClick={() => {
                  setActiveStep(step.id);
                  document.getElementById(`section-${step.id}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              >
                <span className="step-icon">{step.icon}</span>
                <span className="step-num">{step.tag}</span>
                <span className="step-title">{step.label}</span>
              </button>
              {i < PIPELINE_STEPS.length - 1 && (
                <ChevronRight size={14} className="flow-arrow" />
              )}
            </div>
          ))}
        </nav>

        {/* ── PIPELINE STEPS ─────────────────────────────────────── */}
        <div className="pipeline-content">

          {/* RAW INPUT */}
          <section id="section-raw" className="step-panel glass" onClick={() => setActiveStep('raw')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(0,242,254,0.1)', border: '1px solid rgba(0,242,254,0.3)', color: 'var(--neon-cyan)' }}>
                <Activity size={14} /> RAW DATA INPUT
              </div>
              <h2 className="step-title-h2">Stellar Light Curve (Noisy)</h2>
              <p className="step-desc">
                A time-series of the star's brightness (flux) measured by a space telescope. When an orbiting
                body transits the stellar disk, it blocks a fraction of light, creating a characteristic dip.
                Real observations include photon noise, instrument systematics, and stellar variability.
              </p>
            </div>

            {/* SVG illustration of a noisy transit */}
            <div className="svg-chart-box">
              <svg viewBox="0 0 500 160" className="illustration-svg">
                <defs>
                  <linearGradient id="noisyGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--neon-cyan)" stopOpacity="0" />
                    <stop offset="30%" stopColor="var(--neon-cyan)" stopOpacity="0.6" />
                    <stop offset="70%" stopColor="var(--neon-cyan)" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="var(--neon-cyan)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                {[30, 60, 90, 120].map(y => (
                  <line key={y} x1="20" y1={y} x2="480" y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                ))}
                {/* Noisy baseline with dip - illustrated as path */}
                <path
                  d="M20,45 L38,42 L56,48 L74,44 L92,47 L110,43 L128,46 L146,44
                     L160,44 L170,52 L180,72 L190,96 L200,112 L210,118 L220,118 L230,118
                     L240,112 L250,96 L260,72 L270,52 L280,46
                     L298,43 L316,47 L334,44 L352,48 L370,43 L388,46 L406,42 L424,45 L442,47 L460,44 L480,46"
                  stroke="var(--neon-cyan)"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinejoin="round"
                  opacity="0.5"
                />
                {/* Add noise jitter on top */}
                <path
                  d="M20,44 L38,40 L56,50 L74,42 L92,49 L110,41 L128,47 L146,43
                     L160,43 L170,55 L180,70 L190,94 L200,114 L210,116 L220,119 L230,117
                     L240,114 L250,98 L260,70 L270,54 L280,48
                     L298,41 L316,49 L334,42 L352,49 L370,41 L388,47 L406,40 L424,46 L442,48 L460,42 L480,48"
                  stroke="rgba(0,242,254,0.9)"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinejoin="round"
                />
                {/* Labels */}
                <text x="25" y="28" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-heading)">Relative Flux</text>
                <text x="350" y="150" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-heading)">Time (Epochs)</text>
                <text x="185" y="148" fill="var(--neon-cyan)" fontSize="9" fontFamily="var(--font-heading)" textAnchor="middle">← Transit Dip →</text>
              </svg>
            </div>

            <div className="info-banner" style={{ borderLeftColor: 'var(--neon-cyan)' }}>
              <strong>Why is raw data noisy?</strong> Space telescopes such as Kepler and TESS measure photons
              with Poisson statistics. Additional noise comes from cosmic ray hits, detector artifacts, and intrinsic
              stellar oscillations (asteroseismology). The transit dip amplitude can be as small as 84 ppm for an
              Earth-sized planet.
            </div>
          </section>

          {/* STEP 1: SIGNAL DENOISING */}
          <section id="section-denoising" className="step-panel glass" onClick={() => setActiveStep('denoising')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(157,78,221,0.1)', border: '1px solid rgba(157,78,221,0.3)', color: 'var(--neon-purple)' }}>
                <Filter size={14} /> STEP 1: SIGNAL DENOISING
              </div>
              <h2 className="step-title-h2">Savitzky-Golay Filter</h2>
              <p className="step-desc">
                Fits successive sub-sets of adjacent data points with a low-degree polynomial using the method of linear
                least squares. Unlike a simple moving average, the SG filter preserves the characteristic shape of transit
                ingress and egress boundaries — critical for shape-based classification. <em>[cite: 10, 11]</em>
              </p>
            </div>

            <div className="two-col-layout">
              <div className="svg-chart-box">
                <p className="chart-label">Before: Raw (noisy)</p>
                <svg viewBox="0 0 240 120" className="illustration-svg">
                  <path
                    d="M10,30 L25,27 L40,35 L55,28 L70,32 L85,28 L96,30 L103,38 L110,58 L117,76 L124,84 L131,84 L138,76 L145,58 L152,38 L159,31 L170,28 L185,32 L200,27 L215,31 L230,28"
                    stroke="rgba(0,242,254,0.4)"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
              </div>
              <div className="svg-chart-box">
                <p className="chart-label">After: Denoised (SG Filter)</p>
                <svg viewBox="0 0 240 120" className="illustration-svg">
                  <path
                    d="M10,30 L30,30 L50,30 L70,30 L85,30 L95,36 L103,55 L110,73 L117,82 L131,82 L138,73 L145,55 L152,36 L162,30 L180,30 L200,30 L220,30 L230,30"
                    stroke="var(--neon-purple)"
                    strokeWidth="2"
                    fill="none"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-card">
                <Layers size={16} style={{ color: 'var(--neon-purple)' }} />
                <div>
                  <strong>Polynomial Order</strong>
                  <p>Quadratic (order 2) or cubic (order 3) polynomial fit over a sliding window of 5–15 data points.</p>
                </div>
              </div>
              <div className="detail-card">
                <Zap size={16} style={{ color: 'var(--neon-amber)' }} />
                <div>
                  <strong>Key Advantage</strong>
                  <p>Preserves transit depth, ingress/egress slope, and the U/V-shape morphology — unlike Gaussian smoothing which smears edges.</p>
                </div>
              </div>
            </div>
          </section>

          {/* STEP 2: DIP LOCALIZATION */}
          <section id="section-localization" className="step-panel glass" onClick={() => setActiveStep('localization')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: 'var(--neon-amber)' }}>
                <Radio size={14} /> STEP 2: DIP LOCALIZATION
              </div>
              <h2 className="step-title-h2">Wavelet Transform</h2>
              <p className="step-desc">
                The Continuous Wavelet Transform (CWT) decomposes the denoised light curve into time-frequency space.
                By convolving with a Mexican Hat (Ricker) wavelet, the algorithm identifies localized dip events at
                specific frequencies corresponding to transit timescales. <em>[cite: 12, 13, 14]</em>
              </p>
            </div>

            <div className="svg-chart-box" style={{ marginBottom: '16px' }}>
              <p className="chart-label">Wavelet Coefficient Map — Transit energy localizes at transit center</p>
              <svg viewBox="0 0 500 140" className="illustration-svg">
                <defs>
                  <linearGradient id="wavGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="var(--neon-amber)" stopOpacity="0" />
                    <stop offset="100%" stopColor="var(--neon-amber)" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
                {/* wavelet energy envelope */}
                <path
                  d="M20,115 L80,112 L120,105 L150,90 L170,60 L185,30 L200,15 L210,8 L220,15 L235,30 L250,60 L265,90 L290,105 L330,112 L480,115"
                  stroke="var(--neon-amber)"
                  strokeWidth="2"
                  fill="url(#wavGrad)"
                />
                {/* Center marker */}
                <line x1="210" y1="0" x2="210" y2="140" stroke="var(--neon-rose)" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x="218" y="20" fill="var(--neon-rose)" fontSize="9" fontFamily="var(--font-heading)">Transit Center</text>
                {/* Ingress / Egress markers */}
                <line x1="150" y1="80" x2="150" y2="140" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="270" y1="80" x2="270" y2="140" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 3" />
                <text x="150" y="130" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)" textAnchor="middle">Ingress</text>
                <text x="270" y="130" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)" textAnchor="middle">Egress</text>
              </svg>
            </div>

            <div className="detail-grid">
              <div className="detail-card">
                <Target size={16} style={{ color: 'var(--neon-amber)' }} />
                <div>
                  <strong>Time-Frequency Localisation</strong>
                  <p>Converts time-domain profile to frequency components, helping pinpoint exact transit time and duration simultaneously. [cite: 13]</p>
                </div>
              </div>
              <div className="detail-card">
                <Search size={16} style={{ color: 'var(--neon-cyan)' }} />
                <div>
                  <strong>Mexican Hat (Ricker) Wavelet</strong>
                  <p>Optimal for detecting bowl-shaped (U/V) events. Equation: ψ(t) = (1 − t²) · e^(−t²/2). Sensitive to the curvature of the transit profile. [cite: 14]</p>
                </div>
              </div>
            </div>
          </section>

          {/* STEP 3: FEATURE EXTRACTION */}
          <section id="section-features" className="step-panel glass" onClick={() => setActiveStep('features')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: 'var(--neon-emerald)' }}>
                <Cpu size={14} /> STEP 3: FEATURE EXTRACTION
              </div>
              <h2 className="step-title-h2">Five Discriminating Features</h2>
              <p className="step-desc">
                Once the transit window is localised, five numerical features are computed from the denoised profile.
                These serve as input vector to the Random Forest classifier. Hover each card to learn more.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map((f) => (
                <div
                  key={f.id}
                  id={`feat-${f.id}`}
                  className={`feature-card ${activeFeature === f.id ? 'active' : ''}`}
                  style={{ '--feat-color': f.color }}
                  onMouseEnter={() => setActiveFeature(f.id)}
                  onMouseLeave={() => setActiveFeature(null)}
                >
                  <span className="feat-icon" style={{ color: f.color }}>
                    {f.icon}
                    {f.name}
                  </span>
                  <span className="feat-cite">{f.cite}</span>
                  <p className="feat-desc">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* EXTRA: ATMOSPHERIC ANALYSIS */}
          <section id="section-atmosphere" className="step-panel glass" onClick={() => setActiveStep('atmosphere')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.3)', color: '#60a5fa' }}>
                <Globe size={14} /> EXTRA: ATMOSPHERIC ANALYSIS
              </div>
              <h2 className="step-title-h2">Transmission Spectra Analysis</h2>
              <p className="step-desc">
                For candidates classified as planetary, transmission spectroscopy is applied.
                During transit, starlight filtered through the planetary atmosphere carries absorption signatures
                from atmospheric gases at specific wavelengths. Outlining atmospheric composition. <em>[cite: 20, 21]</em>
              </p>
            </div>

            {/* Illustrated absorption spectrum SVG */}
            <div className="svg-chart-box">
              <p className="chart-label">Illustrated Transmission Spectrum — Opacity vs. Wavelength (μm)</p>
              <svg viewBox="0 0 500 160" className="illustration-svg">
                <defs>
                  <linearGradient id="specGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#60a5fa" stopOpacity="0" />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                {/* Base absorption level */}
                <path
                  d="M20,100 L60,100 L70,80 L75,72 L80,80 L90,100
                     L110,100 L118,65 L122,58 L126,65 L135,100
                     L165,100 L172,70 L178,58 L184,70 L192,100
                     L220,100 L228,78 L233,68 L238,78 L248,100
                     L290,100 L298,52 L306,38 L314,52 L322,100
                     L400,100 L480,100"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  fill="url(#specGrad)"
                  strokeLinejoin="round"
                />
                {/* Gas Labels at peaks */}
                <text x="75" y="55" fill="rgba(255,255,255,0.6)" fontSize="8" textAnchor="middle" fontFamily="var(--font-heading)">H₂O</text>
                <text x="122" y="42" fill="rgba(255,255,255,0.6)" fontSize="8" textAnchor="middle" fontFamily="var(--font-heading)">H₂O</text>
                <text x="178" y="42" fill="var(--neon-amber)" fontSize="8" textAnchor="middle" fontFamily="var(--font-heading)">CH₄</text>
                <text x="233" y="52" fill="var(--neon-amber)" fontSize="8" textAnchor="middle" fontFamily="var(--font-heading)">CH₄</text>
                <text x="306" y="22" fill="var(--neon-rose)" fontSize="8" textAnchor="middle" fontFamily="var(--font-heading)">CO₂</text>
                {/* X-axis labels */}
                <text x="20" y="120" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)">1.0μm</text>
                <text x="120" y="120" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)">2.0μm</text>
                <text x="220" y="120" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)">3.0μm</text>
                <text x="320" y="120" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)">4.0μm</text>
                <text x="420" y="120" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)">5.0μm</text>
                {/* Y-axis label */}
                <text x="10" y="60" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-heading)" transform="rotate(-90 10 80)">Opacity</text>
              </svg>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Detectable atmospheric gases and their signature wavelength bands:
            </p>
            <div className="gas-grid">
              {GASES.map((gas) => (
                <div key={gas.name} className="gas-chip" style={{ '--gas-color': gas.color }}>
                  <div className="gas-dot" style={{ background: gas.color }} />
                  <div>
                    <strong>{gas.name}</strong>
                    <span>{gas.wavelengths}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* STEP 4: CLASSIFICATION MODEL */}
          <section id="section-classification" className="step-panel glass" onClick={() => setActiveStep('classification')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: 'var(--neon-rose)' }}>
                <GitBranch size={14} /> STEP 4: CLASSIFICATION MODEL
              </div>
              <h2 className="step-title-h2">Random Forest Classifier</h2>
              <p className="step-desc">
                An ensemble of decision trees, each trained on a random bootstrap sample of the training dataset.
                Votes from all trees are aggregated to determine the final class. Robust to overfitting and well-suited
                for the small feature vectors extracted from photometry pipelines. <em>[cite: 3]</em>
              </p>
            </div>

            {/* Decision tree interactive display */}
            <div className="tree-section">
              <p className="chart-label" style={{ marginBottom: '12px' }}>Representative Decision Tree — Click a node to explore</p>

              {/* Level 0 — root */}
              <div className="tree-level">
                <div
                  id="node-root"
                  className={`tree-node decision-node ${activeNode === 'root' ? 'active-node' : ''}`}
                  onClick={(e) => { e.stopPropagation(); setActiveNode(activeNode === 'root' ? null : 'root'); }}
                >
                  <div className="node-label">Transit Depth</div>
                  <div className="node-question">Depth &gt; 3σ threshold?</div>
                </div>
              </div>

              <div className="tree-connector-row">
                <div className="tree-branch-label yes">Yes</div>
                <div className="tree-branch-label no">No</div>
              </div>

              {/* Level 1 */}
              <div className="tree-level">
                <div
                  id="node-flat"
                  className={`tree-node decision-node ${activeNode === 'flat' ? 'active-node' : ''}`}
                  onClick={(e) => { e.stopPropagation(); setActiveNode(activeNode === 'flat' ? null : 'flat'); }}
                >
                  <div className="node-label">Flatness Index</div>
                  <div className="node-question">Flatness &gt; 0.4?</div>
                </div>
                <div className="tree-node terminal-node" style={{ '--node-color': 'var(--text-muted)' }}>
                  <div className="node-result">No Transit</div>
                  <div className="node-label" style={{ color: 'var(--text-muted)' }}>Stellar Noise</div>
                </div>
              </div>

              <div className="tree-connector-row" style={{ paddingLeft: '0' }}>
                <div className="tree-branch-label yes">U-Shape</div>
                <div className="tree-branch-label no">V-Shape</div>
                <div style={{ flex: 1 }} />
              </div>

              {/* Level 2 */}
              <div className="tree-level">
                <div
                  id="node-symm_u"
                  className={`tree-node decision-node ${activeNode === 'symm_u' ? 'active-node' : ''}`}
                  onClick={(e) => { e.stopPropagation(); setActiveNode(activeNode === 'symm_u' ? null : 'symm_u'); }}
                >
                  <div className="node-label">Symmetry Check</div>
                  <div className="node-question">I/E Ratio ≈ 1.0?</div>
                </div>
                <div
                  id="node-symm_v"
                  className={`tree-node decision-node ${activeNode === 'symm_v' ? 'active-node' : ''}`}
                  onClick={(e) => { e.stopPropagation(); setActiveNode(activeNode === 'symm_v' ? null : 'symm_v'); }}
                >
                  <div className="node-label">Symmetry Check</div>
                  <div className="node-question">I/E Ratio ≈ 1.0?</div>
                </div>
                <div style={{ flex: 1 }} />
              </div>

              {/* Level 3 — leaves */}
              <div className="tree-level leaf-level">
                <div className="tree-node terminal-node" style={{ '--node-color': 'var(--neon-emerald)' }}>
                  <div className="node-result" style={{ color: 'var(--neon-emerald)' }}>🌍 Exoplanet</div>
                  <div className="node-label">U-Shape Base [cite: 6]</div>
                </div>
                <div className="tree-node terminal-node" style={{ '--node-color': 'var(--neon-amber)' }}>
                  <div className="node-result" style={{ color: 'var(--neon-amber)' }}>☀ Star Spot</div>
                  <div className="node-label">Asymmetric U</div>
                </div>
                <div className="tree-node terminal-node" style={{ '--node-color': 'var(--neon-rose)' }}>
                  <div className="node-result" style={{ color: 'var(--neon-rose)' }}>⭐ Binary Star</div>
                  <div className="node-label">V-Shape Base [cite: 5]</div>
                </div>
                <div className="tree-node terminal-node" style={{ '--node-color': 'var(--neon-amber)' }}>
                  <div className="node-result" style={{ color: 'var(--neon-amber)' }}>☀ Star Spot</div>
                  <div className="node-label">Asymmetric V</div>
                </div>
              </div>
            </div>
          </section>

          {/* OUTPUT: PREDICTED RESULTS */}
          <section id="section-output" className="step-panel glass" onClick={() => setActiveStep('output')}>
            <div className="step-header">
              <div className="step-badge" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: 'var(--neon-emerald)' }}>
                <CheckCircle size={14} /> PREDICTED OUTPUT
              </div>
              <h2 className="step-title-h2">Classification Results</h2>
              <p className="step-desc">
                The ensemble decision produces one of two primary outcomes based on transit morphology.
                The transit base shape — U or V — is the most discriminating single feature.
              </p>
            </div>

            <div className="output-grid">
              <div className="output-card exoplanet-card glass">
                <div className="output-icon">🌍</div>
                <h3 style={{ color: 'var(--neon-emerald)' }}>Exoplanet</h3>
                <div className="shape-tag">U-Shape Base</div>
                <p>Flat-bottomed transit. The planetary disk is fully within the stellar disk at mid-transit. Depth = (Rp/Rs)². Symmetric ingress and egress slopes. [cite: 6]</p>
                <div className="svg-shape-demo">
                  <svg viewBox="0 0 120 60" width="120" height="60">
                    <path d="M5,10 H30 L38,38 H82 L90,10 H115" stroke="var(--neon-emerald)" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <div className="output-card binary-card glass">
                <div className="output-icon">⭐</div>
                <h3 style={{ color: 'var(--neon-rose)' }}>Binary Star / Spot</h3>
                <div className="shape-tag" style={{ borderColor: 'rgba(244,63,94,0.4)', color: 'var(--neon-rose)', background: 'rgba(244,63,94,0.08)' }}>V-Shape Base</div>
                <p>Continuously tapered dip — the eclipse source is comparable to or larger than the occulted body. Grazing angles produce V-shaped profiles. [cite: 5]</p>
                <div className="svg-shape-demo">
                  <svg viewBox="0 0 120 60" width="120" height="60">
                    <path d="M5,10 H30 L60,42 L90,10 H115" stroke="var(--neon-rose)" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>
          </section>

        </div>{/* end pipeline-content */}

        {/* FOOTER */}
        <footer className="footer glass">
          <p style={{ fontWeight: 600, marginBottom: '8px', fontFamily: 'var(--font-heading)', fontSize: '0.9rem' }}>
            Pipeline Citations &amp; References
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '900px', margin: '0 auto 12px auto', lineHeight: '1.6' }}>
            [cite: 3] Random Forest ensemble classifier &bull; [cite: 5] V-shape grazing eclipse morphology &bull;
            [cite: 6] U-shape full-disk transit depth formula &bull; [cite: 10, 11] Savitzky-Golay polynomial smoothing &bull;
            [cite: 12, 13] Continuous Wavelet Transform for time-series &bull; [cite: 14] Mexican hat wavelet for transit localisation &bull;
            [cite: 15] Transit depth (Rp/Rs)² derivation &bull; [cite: 16] Transit duration geometry &bull;
            [cite: 17] Ingress/Egress asymmetry metric &bull; [cite: 18] Wavelet peak power feature &bull;
            [cite: 19] Signal-to-Noise ratio for planetary candidates &bull;
            [cite: 20, 21] Transmission spectroscopy and atmospheric composition outlines
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Exoplanet Detection Architecture — Interactive Pipeline Visualization
          </p>
        </footer>

      </div>{/* end container */}
    </div>
  );
}
