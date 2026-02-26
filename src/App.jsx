import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './index.css'

/* ══════════════════════════════════════
   ARCHITECTURE DATA & STORY STEPS
   ══════════════════════════════════════ */
const NODES = [
  { id: 'user', icon: '👤', name: 'Client App', color: '#a78bfa', info: { title: 'The User', body: `The starting point. The user clicks "Checkout".` } },
  { id: 'monolith', icon: '📦', name: 'Monolith Server', color: '#60a5fa', info: { title: 'The Monolith Era', body: `One giant application code base.` } },
  { id: 'db-mono', icon: '🗄️', name: 'Single Database', color: '#3b82f6', info: { title: 'ACID Transactions', body: `Standard SQL Transactions (BEGIN, COMMIT, ROLLBACK).` } },
  { id: 'api', icon: '🔀', name: 'API Gateway', color: '#f472b6', info: { title: 'API Gateway', body: `Routes requests to downstream services.` } },
  { id: 'svc-order', icon: '🛒', name: 'Order Service', color: '#06b6d4', info: { title: 'Order Service', body: `Creates orders. Has its <strong>own database</strong>.` } },
  { id: 'svc-pay', icon: '💳', name: 'Payment Service', color: '#10b981', info: { title: 'Payment Service', body: `Handles billing. Has its own database.` } },
  { id: 'svc-inv', icon: '🏭', name: 'Inventory Service', color: '#f59e0b', info: { title: 'Inventory Service', body: `Manages stock levels. Often where failures occur!` } },
  { id: 'orch', icon: '🧠', name: 'Saga Orchestrator', color: '#eab308', info: { title: 'The Saga Brain', body: `Central coordinator that fires Compensating Commands on failure.` } }
]

const STORY_STEPS = [
  { n: 1, title: 'The Monolith', text: 'One server, one database. ACID transactions guarantee success or rollback.', log: 'BEGIN TRANSACTION; INSERT Order; UPDATE Payment; UPDATE Inventory; COMMIT;', show: ['user', 'monolith', 'db-mono'], activePath: ['user->monolith', 'monolith->db-mono'], status: 'success' },
  { n: 2, title: 'Microservice Split', text: 'We scale! But now, every service has its own database.', log: 'DATABASE-PER-SERVICE deployed.', show: ['user', 'api', 'svc-order', 'svc-pay', 'svc-inv'], activePath: [], status: 'info' },
  { n: 3, title: 'Distributed Failure', text: 'Order ✅ Payment ✅ Inventory ❌!', log: 'ERROR: Inventory empty. Payment deducted. INCONSISTENT STATE!', show: ['user', 'api', 'svc-order', 'svc-pay', 'svc-inv'], activePath: ['user->api', 'api->svc-order', 'api->svc-pay', 'api->svc-inv'], errorNodes: ['svc-inv'], status: 'error' },
  { n: 4, title: 'The Fallout', text: 'The user lost their money, the order is stuck, and the inventory is empty.', log: 'Ticket #9942: "You took my money but my order failed!"', show: ['user', 'api', 'svc-order', 'svc-pay', 'svc-inv'], activePath: [], errorNodes: ['user', 'svc-order', 'svc-pay', 'svc-inv'], status: 'error' },
  { n: 5, title: 'Saga Orchestration', text: 'Enter the Saga Pattern! An Orchestrator coordinates using events.', log: 'Saga Orchestrator deployed. Centralized state machine activated.', show: ['user', 'api', 'orch', 'svc-order', 'svc-pay', 'svc-inv'], activePath: ['api->orch'], status: 'info' },
  { n: 6, title: 'Saga Happy Path', text: 'Orchestrator commands Order -> Payment -> Inventory sequentially.', log: '[Orch] CreateOrder ✅ -> ChargeCard ✅ -> ReserveStock ✅ -> Saga Complete!', show: ['user', 'api', 'orch', 'svc-order', 'svc-pay', 'svc-inv'], activePath: ['api->orch', 'orch->svc-order', 'orch->svc-pay', 'orch->svc-inv'], status: 'success' },
  { n: 7, title: 'Intercepting Failure', text: 'Let`s try the failure again. Order ✅ Payment ✅ Inventory ❌.', log: '[Orch] Inventory Failed. Triggering Compensating Transactions...', show: ['user', 'api', 'orch', 'svc-order', 'svc-pay', 'svc-inv'], activePath: ['orch->svc-inv'], errorNodes: ['svc-inv'], status: 'warning' },
  { n: 8, title: 'The Saga Rollback', text: 'The Orchestrator fires "Compensating Commands" backward! It explicitly refunds the payment and cancels the order.', log: '[Orch] Commanded RefundPayment ✅ -> Commanded CancelOrder ✅. System Consistent.', show: ['user', 'api', 'orch', 'svc-order', 'svc-pay', 'svc-inv'], activePath: ['orch->svc-pay', 'orch->svc-order'], rollbackPath: true, status: 'brand' }
]

/* ──── COMPONENT: SVG ARROW WITH PULSING PARTICLES ──── */
function AnimatedArrow({ id, d, isActive, isHappy, isRollback, isFail, customPulseDuration = 1.5 }) {
  if (!d) return null;
  
  let pathClass = 'flow-path';
  if (isActive) {
    pathClass += ' active';
    if (isHappy && !isFail) pathClass += ' happy';
    if (isFail) pathClass += ' fail';
    if (isRollback) pathClass += ' rollback';
  }

  return (
    <svg className="svg-layer" viewBox="0 0 900 600" width="100%" height="100%" preserveAspectRatio="none">
      <defs>
        <marker id={`head-${id}`} orient="auto" markerWidth="6" markerHeight="8" refX="5.5" refY="4">
          <path d="M0,0 V8 L6,4 Z" fill={isRollback ? 'var(--warning)' : isFail ? 'var(--brand)' : isActive ? 'var(--success)' : 'rgba(255,255,255,0.2)'} opacity={isActive ? 0.9 : 0.2} />
        </marker>
        <marker id={`head-rev-${id}`} orient="auto" markerWidth="6" markerHeight="8" refX="0.5" refY="4">
          <path d="M6,0 V8 L0,4 Z" fill={'var(--warning)'} opacity={isActive ? 0.9 : 0.2} />
        </marker>
        
        <filter id="glow-green"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow-red"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow-orange"><feGaussianBlur stdDeviation="3" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>

      <path className="arrow-path" d={d} markerEnd={isRollback ? '' : `url(#head-${id})`} markerStart={isRollback ? `url(#head-rev-${id})` : ''} />
      <path className={pathClass} d={d} />

      {isActive && (
        <motion.circle 
           r="5" fill="#fff"
           filter={isRollback ? 'url(#glow-orange)' : isFail ? 'url(#glow-red)' : 'url(#glow-green)'}
           initial={{ offsetDistance: isRollback ? "100%" : "0%" }}
           animate={{ offsetDistance: isRollback ? "0%" : "100%" }}
           transition={{ duration: customPulseDuration, repeat: Infinity, ease: "linear" }}
           style={{ offsetPath: `path('${d}')` }}
        />
      )}
    </svg>
  );
}

/* ──── NODE COMPONENT ──── */
function Node({ data, isVisible, isError, isRollback, onClick }) {
  if (!isVisible) return null;
  let highlightClass = '';
  if (isError) highlightClass = 'error-state';
  if (isRollback) highlightClass = 'rollback-state';

  return (
    <motion.div
      className={`node ${highlightClass} visible`}
      style={{ '--node-color': isError ? '#e50914' : isRollback ? '#f59e0b' : data.color }}
      onClick={() => onClick(data)}
      initial={{ opacity: 0, scale: 0.8, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: -30 }}
      transition={{ type: 'spring', damping: 20 }}
    >
      <div className="node-emoji">{data.icon}</div>
      <div className="node-title">{data.name}</div>
      {(data.id.startsWith('svc-') || data.id === 'db-mono') && <div className="db-cylinder">DB</div>}
    </motion.div>
  )
}

/* ──── INFO MODAL ──── */
function Modal({ data, onClose }) {
  if (!data) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div className="modal" initial={{ scale: 0.9, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} onClick={e => e.stopPropagation()} style={{ '--node-color': data.color }}>
        <div className="modal-accent" style={{ background: `linear-gradient(90deg, ${data.color}, transparent)` }} />
        <div className="modal-content">
          <div className="modal-head">
            <div className="modal-icon" style={{ background: data.color }}>{data.icon}</div>
            <h2>{data.info.title}</h2>
          </div>
          <div className="modal-body" dangerouslySetInnerHTML={{ __html: data.info.body }} />
          <button className="modal-close" onClick={onClose}>Close</button>
        </div>
      </motion.div>
    </div>
  )
}

/* ══════════════════
   MAIN APP
   ══════════════════ */
export default function App() {
  const [step, setStep] = useState(1);
  const [modal, setModal] = useState(null);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);

  const currentStep = STORY_STEPS.find(s => s.n === step) || STORY_STEPS[0];

  const play = useCallback(() => {
    setPlaying(true); setStep(1);
    let s = 1;
    timer.current = setInterval(() => {
      s++;
      if (s > STORY_STEPS.length) { setPlaying(false); clearInterval(timer.current); return; }
      setStep(s);
    }, 4500);
  }, []);

  const stop = useCallback(() => { setPlaying(false); clearInterval(timer.current); }, []);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === 'Escape') setModal(null);
      if (e.key === 'ArrowRight' && !playing) setStep(prev => Math.min(prev + 1, 8));
      if (e.key === 'ArrowLeft' && !playing) setStep(prev => Math.max(prev - 1, 1));
      if (e.key === ' ') { e.preventDefault(); playing ? stop() : play(); }
    };
    window.addEventListener('keydown', fn); return () => window.removeEventListener('keydown', fn);
  }, [playing, play, stop]);

  const get = (id) => NODES.find(n => n.id === id);
  const isVis = (id) => currentStep.show.includes(id);
  const isErr = (id) => (currentStep.errorNodes || []).includes(id);
  const isAct = (pathId) => currentStep.activePath.includes(pathId);

  // Define explicit SVG Map Paths for the top-down 900x600 grid ViewBox
  const px = { user: 450, api: 450, mono: 450, orch: 450, o_db: 450, s_ord: 210, s_pay: 450, s_inv: 690 };
  const py = { r1: 80, r2: 260, r3: 440 }; // center points of nodes
  
  const PATHS = {
    'user->monolith': `M ${px.user} ${py.r1+50} L ${px.mono} ${py.r2-60}`,
    'monolith->db-mono': `M ${px.mono} ${py.r2+50} L ${px.o_db} ${py.r3-60}`,
    'user->api': `M ${px.user} ${py.r1+50} L ${px.api} ${py.r2-60}`, 
    'api->orch': `M ${px.api} ${py.r1+50} L ${px.orch} ${py.r2-60}`,
    
    // Curved lines for clean topology
    'orch->svc-order': `M ${px.orch} ${py.r2+60} Q ${px.s_ord} ${py.r2+60} ${px.s_ord} ${py.r3-60}`,
    'orch->svc-pay': `M ${px.orch} ${py.r2+60} L ${px.s_pay} ${py.r3-60}`,
    'orch->svc-inv': `M ${px.orch} ${py.r2+60} Q ${px.s_inv} ${py.r2+60} ${px.s_inv} ${py.r3-60}`,
    
    // Messy Fail branch
    'api->svc-order': `M ${px.api-20} ${py.r1+50} Q ${px.s_ord} ${py.r2} ${px.s_ord} ${py.r3-60}`,
    'api->svc-pay': `M ${px.api} ${py.r1+50} L ${px.s_pay} ${py.r3-60}`,
    'api->svc-inv': `M ${px.api+20} ${py.r1+50} Q ${px.s_inv} ${py.r2} ${px.s_inv} ${py.r3-60}`,
  };

  return (
    <>
      <div className="bg-layer">
        <div className="bg-grid" />
        <div className="bg-orb a" /><div className="bg-orb b" /><div className="bg-orb c" />
        <div className="bg-scanline" />
      </div>

      <header className="header">
        <div className="header-brand">
          <div className="header-icon">🔄</div>
          <div className="header-text">
            <h1>Saga Pattern 3D Interactive</h1>
            <span>Distributed Transactions Architecture</span>
          </div>
        </div>
        <div className="header-controls">
           <button className={`btn-demo ${playing ? 'playing' : ''}`} onClick={playing ? stop : play}>
            {playing ? '⏹ Pause Narrative' : '▶ Play Cinematic Flow'}
          </button>
        </div>
      </header>

      <div className="app-main">
        <div className="canvas">
          
          <div className="arch-layout">
            
            {/* SVG ARROW MAP */}
            {isVis('monolith') && (
              <>
                <AnimatedArrow id="u-m" d={PATHS['user->monolith']} isActive={isAct('user->monolith')} isHappy={true} />
                <AnimatedArrow id="m-d" d={PATHS['monolith->db-mono']} isActive={isAct('monolith->db-mono')} isHappy={true} />
              </>
            )}

            {isVis('api') && !isVis('orch') && (
              <>
                <AnimatedArrow id="u-a" d={PATHS['user->api']} isActive={isAct('user->api')} isHappy={true} />
                <AnimatedArrow id="a-o" d={PATHS['api->svc-order']} isActive={isAct('api->svc-order')} isHappy={true} />
                <AnimatedArrow id="a-p" d={PATHS['api->svc-pay']} isActive={isAct('api->svc-pay')} isHappy={true} />
                <AnimatedArrow id="a-i" d={PATHS['api->svc-inv']} isActive={isAct('api->svc-inv')} isFail={true} />
              </>
            )}

            {isVis('api') && isVis('orch') && (
              <>
                <AnimatedArrow id="u-a2" d={PATHS['user->api']} isActive={isAct('user->api')} isHappy={true} />
                <AnimatedArrow id="a-or" d={PATHS['api->orch']} isActive={isAct('api->orch')} isHappy={true} />
                <AnimatedArrow id="or-o" d={PATHS['orch->svc-order']} isActive={isAct('orch->svc-order')} isHappy={!currentStep.rollbackPath} isRollback={currentStep.rollbackPath} />
                <AnimatedArrow id="or-p" d={PATHS['orch->svc-pay']} isActive={isAct('orch->svc-pay')} isHappy={!currentStep.rollbackPath} isRollback={currentStep.rollbackPath} />
                <AnimatedArrow id="or-i" d={PATHS['orch->svc-inv']} isActive={isAct('orch->svc-inv')} isHappy={false} isFail={true} />
              </>
            )}

            {/* UI NODES */}
            <div className="arch-row" style={{ marginTop: 20 }}>
              <Node data={get('user')} isVisible={isVis('user')} isError={isErr('user')} onClick={setModal} />
              <Node data={get('api')} isVisible={isVis('api')} isError={isErr('api')} onClick={setModal} />
            </div>

            <div className="arch-row">
              <Node data={get('monolith')} isVisible={isVis('monolith')} isError={isErr('monolith')} onClick={setModal} />
              <Node data={get('orch')} isVisible={isVis('orch')} isError={isErr('orch')} isRollback={currentStep.rollbackPath} onClick={setModal} />
            </div>

            <div className="arch-row">
              <Node data={get('db-mono')} isVisible={isVis('db-mono')} isError={isErr('db-mono')} onClick={setModal} />
              <Node data={get('svc-order')} isVisible={isVis('svc-order')} isError={isErr('svc-order')} isRollback={currentStep.rollbackPath} onClick={setModal} />
              <Node data={get('svc-pay')} isVisible={isVis('svc-pay')} isError={isErr('svc-pay')} isRollback={currentStep.rollbackPath} onClick={setModal} />
              <Node data={get('svc-inv')} isVisible={isVis('svc-inv')} isError={isErr('svc-inv')} onClick={setModal} />
            </div>

          </div>
        </div>

        {/* Story Sidebar */}
        <aside className="sidebar">
          <div className="story-panel">
            <div className="story-step-indicator"> CHAPTER {step} of {STORY_STEPS.length} </div>
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                <h2 className={`story-title text-${currentStep.status}`}>{currentStep.title}</h2>
                <p className="story-text">{currentStep.text}</p>
                <div className={`story-log log-${currentStep.status}`}>
                  <span className="log-chevron">&gt;</span> {currentStep.log}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="timeline-nav">
             {STORY_STEPS.map(s => (
               <div key={s.n} className={`timeline-dot ${step === s.n ? 'active' : ''} ${step > s.n ? 'visited' : ''}`} onClick={() => { setStep(s.n); if(playing) stop(); }} title={s.title} />
             ))}
          </div>
          <div className="sidebar-hint"><kbd>←</kbd> <kbd>→</kbd> Navigate • <kbd>Space</kbd> Play/Pause • Click elements for details</div>
        </aside>
      </div>
      <AnimatePresence>{modal && <Modal data={modal} onClose={() => setModal(null)} />}</AnimatePresence>
    </>
  )
}
