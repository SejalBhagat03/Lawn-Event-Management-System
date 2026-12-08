import { useState, useEffect, Fragment } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useSync } from '../../context/SyncContext'

/* ─── Global CSS ─────────────────────────────────────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0.94) translateY(10px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes itemSlideIn {
    from { opacity: 0; transform: translateX(-8px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes selectPulse {
    0%   { box-shadow: 0 0 0 0 rgba(201,168,76,0.5); }
    70%  { box-shadow: 0 0 0 8px rgba(201,168,76,0); }
    100% { box-shadow: 0 0 0 0 rgba(201,168,76,0); }
  }
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  @keyframes savingSpin { to { transform: rotate(360deg); } }

  .sv-fade { animation: fadeUp 0.42s ease both; }

  .sv-overlay {
    position: fixed; inset: 0;
    background: rgba(15,36,25,0.65); backdrop-filter: blur(8px);
    z-index: 600; display: flex; align-items: center; justify-content: center; padding: 20px;
  }
  .sv-modal {
    background: #fff; border-radius: 22px; width: 100%; max-width: 480px;
    max-height: 90vh; overflow-y: auto; padding: 36px 32px 28px;
    box-shadow: 0 32px 80px rgba(15,36,25,0.28);
    animation: popIn 0.28s cubic-bezier(0.34,1.3,0.64,1); position: relative;
  }
  .sv-modal::-webkit-scrollbar { width: 5px; }
  .sv-modal::-webkit-scrollbar-thumb { background: #cde4d4; border-radius: 4px; }
  .sv-modal-title { font-family: 'Cormorant Garamond', serif; font-size: 24px; font-weight: 700; color: #0F2419; margin-bottom: 6px; }
  .sv-modal-subtitle { font-family: 'DM Sans', sans-serif; font-size: 12.5px; color: #7A8C7E; margin-bottom: 24px; }
  .sv-close-btn {
    position: absolute; top: 18px; right: 18px; background: #E8F4EE; border: none;
    border-radius: 9px; width: 34px; height: 34px; font-size: 15px; cursor: pointer;
    color: #1A4A2E; display: flex; align-items: center; justify-content: center;
    transition: background 0.15s, transform 0.15s;
  }
  .sv-close-btn:hover { background: #cfe4d6; transform: scale(1.08); }

  .sv-input {
    width: 100%; border: 1.5px solid #E2EDE6; border-radius: 11px; padding: 11px 14px;
    font-family: 'DM Sans', sans-serif; font-size: 13.5px; color: #0F2419;
    background: #fdfaf6; outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .sv-input:focus { border-color: #2D6B46; box-shadow: 0 0 0 3px rgba(45,107,70,0.12); }
  .sv-input::placeholder { color: #c0cac4; }

  .sv-btn-primary {
    background: #1A4A2E; color: #fff; border: none; border-radius: 10px; padding: 11px 24px;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer;
    transition: background 0.18s, transform 0.12s; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap;
  }
  .sv-btn-primary:hover:not(:disabled) { background: #2D6B46; transform: translateY(-1px); }
  .sv-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

  .sv-btn-ghost {
    background: transparent; color: #7A8C7E; border: 1.5px solid #E2EDE6; border-radius: 10px;
    padding: 11px 20px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.15s; display: inline-flex; align-items: center; gap: 7px; white-space: nowrap;
  }
  .sv-btn-ghost:hover { border-color: #2D6B46; color: #1A4A2E; background: #E8F4EE; }

  .sv-btn-gold {
    background: linear-gradient(135deg, #C9A84C, #F0D080); color: #0F2419; border: none;
    border-radius: 10px; padding: 11px 24px; font-family: 'DM Sans', sans-serif;
    font-size: 13px; font-weight: 800; cursor: pointer; transition: filter 0.18s, transform 0.12s;
    display: inline-flex; align-items: center; gap: 8px; white-space: nowrap;
    box-shadow: 0 3px 16px rgba(201,168,76,0.4);
  }
  .sv-btn-gold:hover:not(:disabled) { filter: brightness(1.08); transform: translateY(-1px); }
  .sv-btn-gold:disabled { opacity: 0.6; cursor: not-allowed; }

  .sv-btn-danger {
    background: transparent; color: #C0392B; border: 1.5px solid #F5C6C2; border-radius: 10px;
    padding: 11px 18px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.15s; display: inline-flex; align-items: center; gap: 7px; white-space: nowrap;
  }
  .sv-btn-danger:hover { background: #FDECEA; border-color: #C0392B; }
  .sv-modal-actions { display: flex; gap: 10px; margin-top: 24px; align-items: center; flex-wrap: wrap; }

  /* ── Service cards ── */
  .sv-card { background: #fff; border: 1.5px solid #E2EDE6; border-radius: 18px; padding: 24px 20px 18px; position: relative; overflow: hidden; transition: box-shadow 0.24s, transform 0.24s, border-color 0.24s; display: flex; flex-direction: column; cursor: default; }
  .sv-card:not(.sv-card--select-mode):hover { box-shadow: 0 10px 36px rgba(26,74,46,0.14); transform: translateY(-3px); border-color: #C9A84C; }
  .sv-card--select-mode { cursor: pointer; }
  .sv-card--select-mode:hover { box-shadow: 0 6px 24px rgba(26,74,46,0.12); transform: translateY(-2px); border-color: #C9A84C; }
  .sv-card--selected { border-color: #C9A84C !important; background: #fffbf0 !important; box-shadow: 0 0 0 3px rgba(201,168,76,0.2), 0 8px 28px rgba(26,74,46,0.12) !important; animation: selectPulse 0.4s ease; }
  .sv-card-btns { position: absolute; top: 12px; left: 12px; display: flex; gap: 5px; opacity: 0; transform: translateY(-4px); transition: opacity 0.2s, transform 0.2s; z-index: 2; }
  .sv-card:not(.sv-card--select-mode):hover .sv-card-btns { opacity: 1; transform: translateY(0); }
  .sv-icon-btn { width: 30px; height: 30px; border-radius: 8px; border: 1.5px solid #E2EDE6; background: rgba(255,255,255,0.95); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: border-color 0.15s, background 0.15s, transform 0.12s; }
  .sv-icon-btn:hover { background: #fff; transform: scale(1.12); }
  .sv-icon-btn.edit:hover { border-color: #2D6B46; }
  .sv-icon-btn.del:hover  { border-color: #C0392B; }
  .sv-add-card { border: 2px dashed #C2D9C9; border-radius: 18px; padding: 28px 22px; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; min-height: 220px; background: rgba(232,244,238,0.3); transition: border-color 0.2s, background 0.2s, transform 0.2s; }
  .sv-add-card:hover { border-color: #C9A84C; background: rgba(232,244,238,0.6); transform: translateY(-2px); }
  .sv-delete-box { background: #FDECEA; border: 1.5px solid #F5C6C2; border-radius: 14px; padding: 18px 20px; margin-bottom: 16px; font-family: 'DM Sans', sans-serif; font-size: 13.5px; color: #C0392B; line-height: 1.5; }
  .sv-skeleton { background: linear-gradient(90deg, #f0f5f1 25%, #e4ede6 50%, #f0f5f1 75%); background-size: 600px 100%; animation: shimmer 1.4s infinite; border-radius: 10px; }
  .sv-error-banner { background: #FDECEA; border: 1.5px solid #F5C6C2; border-radius: 14px; padding: 16px 20px; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #C0392B; display: flex; align-items: center; gap: 10px; margin-bottom: 24px; }
  .sv-select-tray { position: fixed; bottom: 0; left: 0; right: 0; background: #0d2461; border-top: 2px solid rgba(201,168,76,0.4); padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; z-index: 500; flex-wrap: wrap; box-shadow: 0 -8px 32px rgba(13,36,97,0.3); }
  .sv-check-ring { position: absolute; top: 12px; right: 12px; width: 26px; height: 26px; border-radius: 50%; border: 2px solid #E2EDE6; background: #fff; display: flex; align-items: center; justify-content: center; transition: all 0.2s; z-index: 3; }
  .sv-card--selected .sv-check-ring { background: #C9A84C; border-color: #C9A84C; }
  .sv-spinner { width: 14px; height: 14px; border: 2px solid rgba(15,36,25,0.25); border-top-color: #0F2419; border-radius: 50%; animation: savingSpin 0.7s linear infinite; flex-shrink: 0; }

  /* ── Package price banner ── */
  .pkg-price-banner {
    background: linear-gradient(135deg, #0d2461, #1a3a7a);
    border: 1.5px solid rgba(201,168,76,0.35);
    border-radius: 14px;
    padding: 14px 20px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .pkg-price-banner-label {
    font-family: 'DM Sans', sans-serif;
    font-size: 11px;
    font-weight: 800;
    color: rgba(255,255,255,0.45);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 3px;
  }
  .pkg-price-banner-name {
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: #C9A84C;
  }
  .pkg-price-banner-amount {
    font-family: 'Cormorant Garamond', serif;
    font-size: 26px;
    font-weight: 700;
    color: #C9A84C;
    white-space: nowrap;
  }
  .pkg-price-banner-sublabel {
    font-family: 'DM Sans', sans-serif;
    font-size: 10px;
    color: rgba(255,255,255,0.35);
    text-align: right;
    margin-top: 2px;
  }

  /* ── Select mode table ── */
  .sv-table-wrap {
    background: #fff;
    border: 1.5px solid #E2EDE6;
    border-radius: 18px;
    overflow: hidden;
    margin-bottom: 100px;
  }
  .sv-table {
    width: 100%;
    border-collapse: collapse;
    font-family: 'DM Sans', sans-serif;
  }
  .sv-table thead tr {
    background: linear-gradient(135deg, #0d2461, #1a3a7a);
  }
  .sv-table thead th {
    padding: 14px 16px;
    font-size: 11px;
    font-weight: 800;
    color: rgba(255,255,255,0.6);
    text-transform: uppercase;
    letter-spacing: 1px;
    text-align: left;
    white-space: nowrap;
  }
  .sv-table thead th:last-child { text-align: right; }
  .sv-table tbody tr {
    border-bottom: 1px solid #f0f5f1;
    transition: background 0.15s;
    cursor: pointer;
  }
  .sv-table tbody tr:last-child { border-bottom: none; }
  .sv-table tbody tr:hover { background: #fdfaf6; }
  .sv-table tbody tr.sv-row--selected { background: #fffbf0; }
  .sv-table tbody td {
    padding: 14px 16px;
    font-size: 13px;
    color: #1A4A2E;
    vertical-align: middle;
  }
  .sv-table tbody td:last-child { text-align: right; }
  .sv-table-checkbox {
    width: 20px; height: 20px; border-radius: 6px;
    border: 2px solid #E2EDE6; background: #fff;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.18s; flex-shrink: 0;
    cursor: pointer;
  }
  .sv-table-checkbox.checked { background: #C9A84C; border-color: #C9A84C; }
  .sv-tbl-input {
    border: 1.5px solid rgba(201,168,76,0.4); border-radius: 8px;
    padding: 6px 10px; width: 90px;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 700; color: #0F2419;
    background: #fff; outline: none; text-align: center;
    transition: border-color 0.16s, box-shadow 0.16s;
  }
  .sv-tbl-input:focus { border-color: #C9A84C; box-shadow: 0 0 0 2px rgba(201,168,76,0.15); }
  .sv-tbl-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .sv-tbl-input.price { padding-left: 18px; text-align: left; }
  .sv-tbl-price-wrap { position: relative; display: inline-block; }
  .sv-tbl-price-prefix { position: absolute; left: 7px; top: 50%; transform: translateY(-50%); font-size: 11px; color: #9aada2; font-weight: 600; pointer-events: none; }
  .sv-row-total { font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 700; color: #C9A84C; }
  
  .sv-row--compact td { padding-top: 6px !important; padding-bottom: 6px !important; }
  .sv-row--compact .sv-tbl-input { padding: 4px 8px; font-size: 11.5px; height: 28px; width: 75px; }
  .sv-row--compact .sv-row-total { font-size: 15px; }
  .sv-row--compact .sv-table-checkbox { width: 18px; height: 18px; }
  .sv-row--compact .sv-tbl-price-prefix { font-size: 9px; left: 6px; }
  .sv-row--compact .sv-tbl-input.price { padding-left: 15px; }

  /* ── Skeleton row ── */
  .sv-skeleton { background: linear-gradient(90deg, #f0f5f1 25%, #e4ede6 50%, #f0f5f1 75%); background-size: 600px 100%; animation: shimmer 1.4s infinite; border-radius: 10px; }

  /* ── Qty Modal ── */
  .qty-stepper { display: flex; align-items: center; gap: 0; border: 1.5px solid #E2EDE6; border-radius: 12px; overflow: hidden; margin-top: 20px; }
  .qty-stepper-btn { width: 44px; height: 48px; border: none; background: #E8F4EE; cursor: pointer; font-size: 20px; font-weight: 700; color: #1A4A2E; display: flex; align-items: center; justify-content: center; transition: background 0.15s; flex-shrink: 0; }
  .qty-stepper-btn:hover { background: #cfe4d6; }
  .qty-stepper-btn:disabled { opacity: 0.35; cursor: not-allowed; }
  .qty-stepper-val { flex: 1; text-align: center; font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 700; color: #0F2419; border: none; outline: none; background: #fdfaf6; padding: 8px 0; }
  .qty-stepper-val::-webkit-inner-spin-button, .qty-stepper-val::-webkit-outer-spin-button { -webkit-appearance: none; }

  /* ── Mobile Overrides ── */
  @media (max-width: 768px) {
    .sv-modal { padding: 28px 20px 22px; width: 95%; }
    .sv-modal-actions { flex-direction: column; }
    .sv-modal-actions button { width: 100%; justify-content: center; }
    
    .sv-select-tray { padding: 12px 16px; flex-direction: column; align-items: stretch; text-align: center; }
    .sv-select-tray .sv-btn-gold { width: 100%; justify-content: center; }
    
    /* Instead of hiding columns, we will handle the table or card switch in the component */
    .sv-table-wrap { border: none; background: transparent; }
    .sv-table { display: block; }
    .sv-table thead { display: none; } /* Hide headers on mobile cards */
    .sv-table tbody, .sv-table tr, .sv-table td { display: block; width: 100%; }
    .sv-table tr { 
      background: #fff; 
      border: 1.5px solid #E2EDE6; 
      border-radius: 18px; 
      margin-bottom: 12px; 
      padding: 16px;
      position: relative;
    }
    .sv-table td { padding: 0 !important; border: none !important; margin-bottom: 12px; }
    .sv-table td:last-child { text-align: left !important; margin-bottom: 0; }
    
    /* Custom layout for mobile row */
    .sv-mobile-row-header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
    .sv-mobile-row-pricing { 
      display: grid; 
      grid-template-columns: repeat(2, 1fr); 
      gap: 12px; 
      background: #f8fafc; 
      padding: 12px; 
      border-radius: 12px;
      border: 1px solid #edf2f7;
    }
    .sv-mobile-price-item { display: flex; flex-direction: column; gap: 4px; }
    .sv-mobile-price-label { fontSize: 10px; fontWeight: 800; color: #94a3b8; textTransform: uppercase; letterSpacing: 0.5px; }

    .sv-row--compact.sv-table tr { padding: 8px 12px; margin-bottom: 8px; }
    .sv-row--compact .sv-mobile-row-header { margin-bottom: 8px; }
    .sv-row--compact .sv-mobile-row-pricing { padding: 8px; gap: 8px; }
  }

  @media (max-width: 480px) {
    .sv-table-wrap { margin-bottom: 140px; }
    .pkg-price-banner { padding: 12px 14px; }
    .pkg-price-banner-amount { font-size: 20px; }
  }
`

/* ─── Icons ──────────────────────────────────────────────────────────────── */
const Icon = ({ name, size = 22, color = '#1A4A2E' }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    plus: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    trash: <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 1.6 }} width={size} height={size}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
    leaf: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" /></svg>,
    edit: <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 1.6 }} width={size} height={size}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
    warn: <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 1.6 }} width={size} height={size}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
    check: <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 1.6 }} width={size} height={size}><polyline points="20 6 9 17 4 12" /></svg>,
    refresh: <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 1.6 }} width={size} height={size}><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>,
    arrowLeft: <svg viewBox="0 0 24 24" style={{ ...s, strokeWidth: 1.8 }} width={size} height={size}><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
    list: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
    wallet: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
    pkg: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><line x1="16.5" y1="9.4" x2="7.5" y2="4.21" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>,
    birthday: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" /><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" /><path d="M2 21h20" /><path d="M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01" /></svg>,
    wedding: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="8" cy="8" r="5" /><circle cx="16" cy="16" r="5" /><path d="M11 11l2 2" /></svg>,
    corporate: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
    floral: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></svg>,
    lighting: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1.3.5 2.6 1.5 3.5.8.8 1.3 1.5 1.5 2.5" /><path d="M9 18h6M10 22h4" /></svg>,
    cleanup: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M3 20h18M5 20v-3l12-10l3 3l-10 12h-5zM15 5l3 3" /></svg>,
    mowing: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><path d="M7 10h10v4h-10z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /><path d="M12 10V6M9 6h6" /></svg>,
    chevronDown: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="6 9 12 15 18 9" /></svg>,
    chevronUp: <svg viewBox="0 0 24 24" style={s} width={size} height={size}><polyline points="18 15 12 9 6 15" /></svg>,
  }
  return icons[name] || null
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const normalize = (doc) => ({ ...doc, id: doc._id })
const parsePrice = (priceStr) => {
  if (!priceStr) return 0
  const num = parseInt(String(priceStr).replace(/[^0-9]/g, ''), 10)
  return isNaN(num) ? 0 : num
}

const formatInput = (val) => {
  if (val === undefined || val === null || val === '') return ''
  const num = val.toString().replace(/[^0-9.]/g, '')
  if (!num) return ''
  return Number(num).toLocaleString('en-IN')
}

const parseInput = (val) => {
  return String(val).replace(/,/g, '')
}

function Modal({ open, onClose, title, subtitle, children }) {
  if (!open) return null
  return (
    <div className="sv-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sv-modal">
        <button className="sv-close-btn" onClick={onClose}>✕</button>
        <div className="sv-modal-title">{title}</div>
        {subtitle && <div className="sv-modal-subtitle">{subtitle}</div>}
        {children}
      </div>
    </div>
  )
}

function SkeletonCard({ delay }) {
  return (
    <div className="sv-card" style={{ animationDelay: `${delay}s`, gap: 12 }}>
      <div className="sv-skeleton" style={{ width: 70, height: 20, borderRadius: 20 }} />
      <div className="sv-skeleton" style={{ width: 48, height: 48, borderRadius: 13 }} />
      <div className="sv-skeleton" style={{ width: '100%', height: 12 }} />
      <div className="sv-skeleton" style={{ width: '90%', height: 12 }} />
      <div className="sv-skeleton" style={{ width: '75%', height: 12 }} />
      <div style={{ height: 1, background: '#E2EDE6', margin: '6px 0' }} />
      <div className="sv-skeleton" style={{ width: '40%', height: 16 }} />
    </div>
  )
}

/* ─── Service Form ───────────────────────────────────────────────────────── */
const BLANK = { name: '', price: '', items: [{ name: '', price: '' }] }

function ServiceForm({ form, onChange }) {
  const addRow = () => onChange({ ...form, items: [...(form.items || []), { name: '', price: '' }] })
  const removeRow = (idx) => onChange({ ...form, items: (form.items || []).filter((_, i) => i !== idx) })
  const updateRow = (idx, field, val) => onChange({ ...form, items: (form.items || []).map((row, i) => i === idx ? { ...row, [field]: val } : row) })
  const items = form.items || []
  const filled = items.filter(r => r.name.trim())
  const labelStyle = { fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 800, color: '#aabcb2', letterSpacing: '.7px', textTransform: 'uppercase', marginBottom: 6, paddingLeft: 4 }
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 20 }}>
        <div>
          <div style={labelStyle}>Service Name</div>
          <input className="sv-input" placeholder="e.g. Deluxe Wedding Package" value={form.name || ''} onChange={e => onChange({ ...form, name: e.target.value })} />
        </div>
        <div>
          <div style={labelStyle}>Base Price</div>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#7A8C7E', fontSize: 13, fontWeight: 600 }}>₹</span>
            <input type="text" className="sv-input" style={{ paddingLeft: 22 }} placeholder="5,000" 
              value={formatInput(form.price)} 
              onChange={e => {
                const v = parseInput(e.target.value);
                if (!isNaN(v) || v === '') onChange({ ...form, price: v })
              }} />
          </div>
        </div>
      </div>
      <div style={labelStyle}>Included Items</div>
      {items.map((row, idx) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 28px', gap: 10, alignItems: 'center', marginBottom: 8, animation: 'itemSlideIn 0.18s ease both' }}>
          <input className="sv-input" placeholder="e.g. Chairs" value={row.name} onChange={e => updateRow(idx, 'name', e.target.value)} />
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#7A8C7E', fontSize: 11, fontWeight: 600 }}>₹</span>
            <input type="text" className="sv-input" style={{ paddingLeft: 18, fontSize: 12 }} placeholder="Price" 
              value={formatInput(row.price)} 
              onChange={e => {
                const v = parseInput(e.target.value);
                if (!isNaN(v) || v === '') updateRow(idx, 'price', v)
              }} />
          </div>
          <button onClick={() => removeRow(idx)} disabled={items.length === 1}
            style={{ width: 26, height: 26, borderRadius: 7, border: '1.5px solid #F5C6C2', background: 'transparent', cursor: items.length === 1 ? 'not-allowed' : 'pointer', color: '#C0392B', fontSize: 15, opacity: items.length === 1 ? 0.3 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s' }}
            onMouseEnter={e => { if (items.length > 1) e.currentTarget.style.background = '#FDECEA' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
          >×</button>
        </div>
      ))}
      <button onClick={addRow}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: '1.5px dashed #C2D9C9', borderRadius: 8, padding: '7px 16px', fontSize: 12, fontWeight: 600, color: '#2D6B46', cursor: 'pointer', marginTop: 4, fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#1A4A2E'; e.currentTarget.style.background = '#E8F4EE' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#C2D9C9'; e.currentTarget.style.background = 'none' }}
      >
        <Icon name="plus" size={13} color="#2D6B46" /> Add item
      </button>
      {filled.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 16, padding: '12px 14px', background: '#E8F4EE', borderRadius: 11, animation: 'fadeUp 0.2s ease both' }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 800, color: '#7A8C7E', letterSpacing: 0.6, textTransform: 'uppercase', alignSelf: 'center', marginRight: 4 }}>Preview</span>
          {filled.map((r, i) => (
            <span key={i} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 700, background: '#fff', border: '1px solid #C2D9C9', color: '#1A4A2E', padding: '3px 11px', borderRadius: 20 }}>
              {r.name}{r.price ? ` (₹${r.price})` : ''}
            </span>
          ))}
        </div>
      )}
    </>
  )
}

/* ─── Delete modal ───────────────────────────────────────────────────────── */
function DeleteModal({ service, onConfirm, onCancel, loading }) {
  const items = service.items || []
  return (
    <Modal open onClose={onCancel} title="Remove Service?">
      <div className="sv-delete-box">
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Icon name="warn" size={20} color="#C0392B" />
          <div>
            <strong>Remove this service?</strong>
            <div style={{ marginTop: 5, fontSize: 13, opacity: .85 }}>This will permanently delete it and cannot be undone.</div>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#E8F4EE', borderRadius: 12, padding: '12px 16px', marginBottom: 4 }}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: '#fff', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="list" size={22} color="#2D6B46" />
        </div>
        <div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: '#0F2419' }}>{items[0]?.name || 'Service'}{items.length > 1 ? ` +${items.length - 1} more` : ''}</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: '#7A8C7E' }}>{items.length} item{items.length !== 1 ? 's' : ''}</div>
        </div>
      </div>
      <div className="sv-modal-actions">
        <button className="sv-btn-danger" onClick={onConfirm} disabled={loading}>
          <Icon name="trash" size={14} color="#C0392B" />{loading ? 'Removing…' : 'Yes, Remove'}
        </button>
        <button className="sv-btn-ghost" onClick={onCancel} disabled={loading}>Keep Service</button>
      </div>
    </Modal>
  )
}

/* ─── Add card (non-select mode) ─────────────────────────────────────────── */
function AddCard({ onClick }) {
  return (
    <div className="sv-add-card" onClick={onClick}>
      <div style={{ width: 52, height: 52, borderRadius: 14, marginBottom: 14, background: '#E8F4EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="plus" size={26} color="#2D6B46" />
      </div>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 700, color: '#1A4A2E' }}>Add Service</div>
      <div style={{ fontSize: 12, color: '#7A8C7E', marginTop: 4, fontFamily: "'DM Sans', sans-serif" }}>Expand your offerings</div>
    </div>
  )
}

// ─── Responsive detection hook ─────────────────────────────────────────────
function useIsMobile(query = '(max-width: 768px)') {
  const [matches, setMatches] = useState(window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [query])
  return matches
}

/* ─── Service Table Row (select mode) ───────────────────────────────────── */
function ServiceTableRow({ 
  s, 
  selectedIds, 
  onToggle, 
  selectionData, 
  onQtyChange, 
  onPriceChange, 
  onManualTotalChange, 
  editingTotals, 
  onToggleEditTotal,
  editingPrices,
  onToggleEditPrice,
  expanded,
  onToggleExpand
}) {
  const isMobile = useIsMobile()
  const items = s.items || []
  const hasSubItems = items.length > 0

  const renderRow = (id, name, desc, basePriceStr, isSubItem = false, indent = 0) => {
    const selected = selectedIds.has(id)
    const d = selectionData[id] || { qty: 1, price: parsePrice(basePriceStr), manualTotal: '' }
    const qty = parseFloat(d.qty) || 1
    const price = parseFloat(d.price) || 0
    const rowTotal = selected ? (parseFloat(d.manualTotal) || (qty * price)) : 0
    const isEditingTotal = editingTotals.has(id)

    if (isMobile) {
      return (
        <tr className={selected ? 'sv-row--selected' : ''} onClick={() => !selected && onToggle(id, parsePrice(basePriceStr))}>
          <td style={{ paddingLeft: isSubItem ? 30 : 16 }}>
            <div className="sv-mobile-row-header">
              <div
                className={`sv-table-checkbox ${selected ? 'checked' : ''}`}
                onClick={e => { e.stopPropagation(); onToggle(id, parsePrice(basePriceStr)) }}
                style={{ marginTop: 2 }}
              >
                {selected && <Icon name="check" size={12} color="#fff" />}
              </div>
              <div 
                style={{ flex: 1, minWidth: 0, cursor: hasSubItems ? 'pointer' : 'default' }}
                onClick={e => { if (hasSubItems && !isSubItem) { e.stopPropagation(); onToggleExpand(); } }}
              >
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: isSubItem ? 15 : 18, fontWeight: 700, color: isSubItem ? '#2D6B46' : '#1A4A2E', lineHeight: 1.2 }}>
                  {isSubItem && <span style={{ color: '#C9A84C', marginRight: 8 }}>└</span>}
                  {name}
                </div>
                {desc && !expanded && (
                  <div style={{ fontSize: 11, color: '#7A8C7E', marginTop: 4, fontFamily: "'DM Sans', sans-serif" }}>
                    {desc}
                  </div>
                )}
              </div>
              {!isSubItem && hasSubItems && (
                <button 
                  onClick={e => { e.stopPropagation(); onToggleExpand() }}
                  style={{ background: '#E8F4EE', border: 'none', borderRadius: 6, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={14} color="#1A4A2E" />
                </button>
              )}
              {selected && (
                 <button
                   onClick={e => { e.stopPropagation(); onToggle(id, parsePrice(basePriceStr)) }}
                   style={{ background: '#FDECEA', border: 'none', borderRadius: 6, padding: '4px 8px', color: '#C0392B', fontSize: 10, fontWeight: 800 }}
                 >REMOVE</button>
              )}
            </div>

            {selected && (
              <div className="sv-mobile-row-pricing">
                <div className="sv-mobile-price-item">
                  <span className="sv-mobile-price-label">Price</span>
                  {editingPrices.has(id) ? (
                    <div className="sv-tbl-price-wrap" style={{ width: '100%' }}>
                      <span className="sv-tbl-price-prefix">₹</span>
                      <input
                        type="number" min={0}
                        className="sv-tbl-input price"
                        style={{ width: '100%' }}
                        value={d.price}
                        onChange={e => onPriceChange(id, e.target.value)}
                        onClick={e => e.stopPropagation()}
                        autoFocus
                      />
                      <button 
                        onClick={e => { e.stopPropagation(); onToggleEditPrice(id) }}
                        style={{ position: 'absolute', right: -30, top: '50%', transform: 'translateY(-50%)', background: '#1A4A2E', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 9, fontWeight: 800, cursor: 'pointer' }}
                      >OK</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="sv-row-total" style={{ fontSize: 18 }}>₹{parseFloat(d.price || 0).toLocaleString('en-IN')}</span>
                      <button 
                        onClick={e => { e.stopPropagation(); onToggleEditPrice(id) }}
                        style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #C9A84C40', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                      >
                        <Icon name="edit" size={11} color="#C9A84C" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="sv-mobile-price-item">
                  <span className="sv-mobile-price-label">Quantity</span>
                  <input
                    type="number" min={1}
                    className="sv-tbl-input"
                    style={{ width: '100%', textAlign: 'left' }}
                    value={d.qty}
                    onChange={e => onQtyChange(id, e.target.value)}
                    onClick={e => e.stopPropagation()}
                  />
                </div>
                <div className="sv-mobile-price-item" style={{ gridColumn: 'span 2', borderTop: '1px dashed #e2e8f0', paddingTop: 8, marginTop: 4 }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="sv-mobile-price-label">Row Total {isEditingTotal ? '(Editing)' : ''}</span>
                    
                    {isEditingTotal ? (
                      <div className="sv-tbl-price-wrap" style={{ width: 120 }}>
                        <span className="sv-tbl-price-prefix">₹</span>
                        <input
                          type="number"
                          className="sv-tbl-input price"
                          style={{ fontSize: 16, color: '#C9A84C' }}
                          value={d.manualTotal}
                          onChange={e => onManualTotalChange(id, e.target.value)}
                          onClick={e => e.stopPropagation()}
                          autoFocus
                        />
                        <button 
                          onClick={e => { e.stopPropagation(); onToggleEditTotal(id) }}
                          style={{ position: 'absolute', right: -30, top: '50%', transform: 'translateY(-50%)', background: '#1A4A2E', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 9, fontWeight: 800, cursor: 'pointer' }}
                        >OK</button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="sv-row-total" style={{ fontSize: isSubItem ? 16 : 20 }}>₹{rowTotal.toLocaleString('en-IN')}</span>
                        <button 
                          onClick={e => { e.stopPropagation(); onToggleEditTotal(id) }}
                          style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #C9A84C40', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        >
                          <Icon name="edit" size={11} color="#C9A84C" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            {!selected && (
              <div style={{ fontSize: 11, fontWeight: 700, color: '#C9A84C', marginTop: 4 }}>
                Price: {basePriceStr ? (String(basePriceStr).startsWith('₹') ? basePriceStr : `₹${Number(basePriceStr.toString().replace(/[^0-9.]/g,'')).toLocaleString('en-IN')}`) : '₹0'}
              </div>
            )}
          </td>
        </tr>
      )
    }

    return (
      <tr key={id} className={`${selected ? 'sv-row--selected' : ''} ${isSubItem ? 'sv-row--compact' : ''}`} onClick={() => !selected && onToggle(id, parsePrice(basePriceStr))}>
        {/* DESKTOP VIEW (Hidden on mobile via CSS) */}
        <td className="d-none d-md-table-cell" style={{ width: 44, paddingLeft: indent + 16 }}>
          <div className={`sv-table-checkbox ${selected ? 'checked' : ''}`} onClick={e => { e.stopPropagation(); onToggle(id, parsePrice(basePriceStr)) }}>
            {selected && <Icon name="check" size={12} color="#fff" />}
          </div>
        </td>

        <td className="d-none d-md-table-cell">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: hasSubItems ? 'pointer' : 'default' }}
            onClick={e => { if (hasSubItems) { e.stopPropagation(); onToggleExpand(); } }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: isSubItem ? 15 : 17, fontWeight: 700, color: isSubItem ? '#2D6B46' : '#1A4A2E', lineHeight: 1.2 }}>
              {isSubItem && <span style={{ color: '#C9A84C', marginRight: 8 }}>└</span>}
              {name}
            </div>
            {!isSubItem && hasSubItems && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#F0F4F1', padding: '2px 8px', borderRadius: 12 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#7A8C7E', textTransform: 'uppercase' }}>Sub-services</span>
                <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={12} color="#7A8C7E" />
              </div>
            )}
          </div>
          {desc && !expanded && (
            <div style={{ fontSize: 11.5, color: '#7A8C7E', marginTop: 3, fontFamily: "'DM Sans', sans-serif" }}>{desc}</div>
          )}
        </td>

        <td className="d-none d-md-table-cell" onClick={e => e.stopPropagation()}>
          {selected ? (
            editingPrices.has(id) ? (
              <div className="sv-tbl-price-wrap">
                <span className="sv-tbl-price-prefix">₹</span>
                <input type="number" min={0} className="sv-tbl-input price" value={d.price} inputMode="decimal" onChange={e => onPriceChange(id, e.target.value)} autoFocus />
                <button onClick={() => onToggleEditPrice(id)} style={{ position: 'absolute', right: -30, top: '50%', transform: 'translateY(-50%)', background: '#1A4A2E', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 9, fontWeight: 800 }}>OK</button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="sv-row-total" style={{ fontSize: isSubItem ? 15 : 18 }}>₹{parseFloat(d.price || 0).toLocaleString('en-IN')}</span>
                <button onClick={() => onToggleEditPrice(id)} style={{ width: 24, height: 24, borderRadius: 6, border: '1.5px solid #C9A84C30', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="edit" size={12} color="#C9A84C" />
                </button>
              </div>
            )
          ) : (
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: isSubItem ? 11.5 : 13, fontWeight: 700, color: '#C9A84C' }}>
              {basePriceStr ? (String(basePriceStr).startsWith('₹') ? basePriceStr : `₹${basePriceStr}`) : '₹0'}
            </span>
          )}
        </td>

        <td className="d-none d-md-table-cell" onClick={e => e.stopPropagation()}>
          {selected ? <input type="number" min={1} className="sv-tbl-input" value={d.qty} onChange={e => onQtyChange(id, e.target.value)} /> : <span style={{ color: '#d1d5db', fontSize: 13 }}>-</span>}
        </td>

        <td className="d-none d-md-table-cell" onClick={e => e.stopPropagation()} style={{ textAlign: 'right' }}>
          {selected ? (
            isEditingTotal ? (
              <div className="sv-tbl-price-wrap" style={{ display: 'inline-block' }}>
                <span className="sv-tbl-price-prefix">₹</span>
                <input type="number" className="sv-tbl-input price" style={{ fontSize: 16, color: '#C9A84C', width: 110 }} value={d.manualTotal} inputMode="decimal" onChange={e => onManualTotalChange(id, e.target.value)} autoFocus />
                <button onClick={() => onToggleEditTotal(id)} style={{ position: 'absolute', right: -30, top: '50%', transform: 'translateY(-50%)', background: '#1A4A2E', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 9, fontWeight: 800 }}>OK</button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                <span className="sv-row-total" style={{ fontSize: isSubItem ? 15 : 18 }}>₹{rowTotal.toLocaleString('en-IN')}</span>
                <button onClick={() => onToggleEditTotal(id)} style={{ width: 24, height: 24, borderRadius: 6, border: '1.5px solid #C9A84C30', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="edit" size={12} color="#C9A84C" />
                </button>
              </div>
            )
          ) : <span style={{ color: '#d1d5db', fontSize: 13 }}>-</span>}
        </td>

        <td className="d-none d-md-table-cell" onClick={e => e.stopPropagation()}>
          {selected && <button onClick={() => onToggle(id, parsePrice(basePriceStr))} style={{ background: 'none', border: '1.5px solid #F5C6C2', borderRadius: 7, padding: isSubItem ? '2px 8px' : '4px 10px', color: '#C0392B', fontSize: isSubItem ? 10 : 12, fontWeight: 700 }}>✕</button>}
        </td>

        {/* MOBILE VIEW (Visible only on small screens) */}
        <td className="d-md-none" style={{ padding: 0 }}>
          <div className="sv-mobile-row-header">
            <div className={`sv-table-checkbox ${selected ? 'checked' : ''}`} onClick={e => { e.stopPropagation(); onToggle(id, parsePrice(basePriceStr)) }}>
              {selected && <Icon name="check" size={12} color="#fff" />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 700, color: '#1A4A2E' }}>{name}</div>
              {desc && <div style={{ fontSize: 11, color: '#7A8C7E' }}>{desc}</div>}
            </div>
            {selected && (
              <button onClick={e => { e.stopPropagation(); onToggle(id, parsePrice(basePriceStr)) }} style={{ border: 'none', background: '#FDECEA', color: '#C0392B', borderRadius: 6, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="trash" size={12} color="#C0392B" />
              </button>
            )}
          </div>

          {selected && (
            <div className="sv-mobile-row-pricing">
              <div className="sv-mobile-price-item">
                <span className="sv-mobile-price-label">Unit Price</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: '#C9A84C' }}>₹{parseFloat(d.price || 0).toLocaleString('en-IN')}</span>
                  <button onClick={e => { e.stopPropagation(); onToggleEditPrice(id) }} style={{ background: '#fff', borderRadius: 4, width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #E2EDE6' }}>
                    <Icon name="edit" size={10} color="#C9A84C" />
                  </button>
                </div>
              </div>
              <div className="sv-mobile-price-item">
                <span className="sv-mobile-price-label">Quantity</span>
                <input type="number" className="sv-tbl-input" style={{ width: '100%', height: 32 }} value={d.qty} onChange={e => onQtyChange(id, e.target.value)} onClick={e => e.stopPropagation()} />
              </div>
              <div className="sv-mobile-price-item" style={{ gridColumn: 'span 2', borderTop: '1px solid #edf2f7', paddingTop: 8, marginTop: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="sv-mobile-price-label">Subtotal</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="sv-row-total" style={{ fontSize: 18 }}>₹{rowTotal.toLocaleString('en-IN')}</span>
                    <button onClick={e => { e.stopPropagation(); onToggleEditTotal(id) }} style={{ background: '#fff', borderRadius: 4, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #E2EDE6' }}>
                      <Icon name="edit" size={11} color="#C9A84C" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {!selected && (
            <div style={{ fontSize: 12, fontWeight: 700, color: '#C9A84C', marginTop: 8 }}>
              Price: {basePriceStr ? (String(basePriceStr).startsWith('₹') ? basePriceStr : `₹${basePriceStr}`) : '₹0'}
            </div>
          )}
        </td>
      </tr>
    )
  }

  const desc = items.slice(0, 3).map(i => i.name).join(' · ') + (items.length > 3 ? ` +${items.length - 3} more` : '')

  return (
    <Fragment key={s.id}>
      {renderRow(`${s.id}-main`, s.name || items[0]?.name || 'Unnamed', desc, s.price)}
      {expanded && hasSubItems && items.map((item, idx) => (
        renderRow(`${s.id}-sub-${idx}`, item.name, null, item.price, true, 24)
      ))}
    </Fragment>
  )
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function Services() {
  const navigate = useNavigate()
  const location = useLocation()

  const selectMode = location.state?.selectMode === true
  const wizState = location.state?.wizState || null
  const selectedPackage = location.state?.selectedPackage || null
  const selectedPackageObj = location.state?.selectedPackageObj || null

  const [services, setServices] = useState(() => {
    const cached = localStorage.getItem('zootopia_services_cache')
    if (cached) {
      try {
        return JSON.parse(cached)
      } catch (e) {
        return []
      }
    }
    return []
  })
  const [loading, setLoading] = useState(() => {
    const cached = localStorage.getItem('zootopia_services_cache')
    return !cached
  })
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [fetchErr, setFetchErr] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState({ ...BLANK })
  const [editTarget, setEditTarget] = useState(null)
  const [editForm, setEditForm] = useState(null)
  const [delTarget, setDelTarget] = useState(null)
  const [selectedIds, setSelectedIds] = useState(() => {
    const existing = location.state?.customServices || []
    return new Set(existing.map(s => s._originalId).filter(Boolean))
  })
  const [selectionData, setSelectionData] = useState(() => {
    const existing = location.state?.customServices || []
    const data = {}
    existing.forEach(s => {
      if (s._originalId) {
        data[s._originalId] = { 
          qty: s.qty || 1, 
          price: s.unitPrice || 0,
          manualTotal: (s.manualTotal || s.rowTotal || (s.qty * s.unitPrice)).toString()
        }
      }
    })
    return data
  })
  const [editingTotals, setEditingTotals] = useState(new Set())
  const [editingPrices, setEditingPrices] = useState(new Set())
  const [expandedIds, setExpandedIds] = useState(new Set())

  const pkgUnitPrice = selectedPackageObj ? parsePrice(selectedPackageObj.price) : 0

  const toggleEditTotal = (id) => {
    setEditingTotals(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else {
        n.add(id)
        const d = selectionData[id]
        if (d && !d.manualTotal) {
          const qty = parseFloat(d.qty) || 1
          const price = parseFloat(d.price) || 0
          setSelectionData(prevData => ({
            ...prevData,
            [id]: { ...prevData[id], manualTotal: (qty * price).toString() }
          }))
        }
      }
      return n
    })
  }

  const toggleEditPrice = (id) => {
    setEditingPrices(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  const toggleSelect = (id, basePrice = 0) => {
    setSelectedIds(prev => {
      const n = new Set(prev)
      if (n.has(id)) {
        n.delete(id)
      } else {
        n.add(id)
        setSelectionData(d => ({
          ...d,
          [id]: { qty: d[id]?.qty || 1, price: d[id]?.price !== undefined ? d[id].price : basePrice },
        }))
      }
      return n
    })
  }

  const handleQtyChange = (id, val) => setSelectionData(d => {
    const numQty = parseFloat(val) || 0
    const price = parseFloat(d[id]?.price) || 0
    return { ...d, [id]: { ...d[id], qty: val, manualTotal: (numQty * price).toString() } }
  })
  const handlePriceChange = (id, val) => setSelectionData(d => {
    const price = parseFloat(val) || 0
    const qty = parseFloat(d[id]?.qty) || 0
    return { ...d, [id]: { ...d[id], price: val, manualTotal: (qty * price).toString() } }
  })
  const handleManualTotalChange = (id, val) => setSelectionData(d => ({ ...d, [id]: { ...d[id], manualTotal: val } }))

  const { isOnline } = useSync()

  const FALLBACK_SERVICES = [
    { id: 'S1', name: 'Lawn 1 Rental', price: '₹1,50,000', category: 'Venue', desc: 'Main lawn area' },
    { id: 'S2', name: 'Lawn 2 Rental', price: '₹1,00,000', category: 'Venue', desc: 'Side lawn area' },
    { id: 'S3', name: 'Catering (Basic)', price: '₹800', category: 'Catering', desc: 'Per person basic buffet' },
    { id: 'S4', name: 'Catering (Premium)', price: '₹1200', category: 'Catering', desc: 'Per person premium buffet' },
    { id: 'S5', name: 'Decoration (Floral)', price: '₹25,000', category: 'Decoration', desc: 'Standard floral decor' }
  ];

  const fetchServices = async () => {
    setLoading(true); setFetchErr(null)
    try {
      const { data } = await api.get('/services')
      const normalized = data.map(normalize)
      setServices(normalized)
      // Cache for offline use
      localStorage.setItem('zootopia_services_cache', JSON.stringify(normalized))
    } catch (err) {
      console.error('Fetch services failed:', err)
      const cached = localStorage.getItem('zootopia_services_cache')
      if (cached) {
        setServices(JSON.parse(cached))
        toast('Using cached services list (Offline)', { icon: '📦' })
      } else {
        // First-time offline fallback
        setServices(FALLBACK_SERVICES.map(normalize))
        toast('Using offline starter pack', { icon: '🛡️' })
      }
    } finally { setLoading(false) }
  }

  useEffect(() => { 
    if (!isOnline) {
      const cached = localStorage.getItem('zootopia_services_cache')
      if (cached) {
        setServices(JSON.parse(cached))
        setLoading(false)
        return
      }
    }
    fetchServices() 
  }, [isOnline])

  const servicesTotal = Array.from(selectedIds)
    .reduce((sum, id) => {
      const d = selectionData[id] || {}
      return sum + (parseFloat(d.manualTotal) || 0)
    }, 0)

  const packagePrice = pkgUnitPrice
  const grandTotal = packagePrice + servicesTotal

  const handleConfirmSelection = async () => {
    if (selectedIds.size === 0) { toast.error('Please select at least one service'); return }
    setConfirming(true)
    try {
      const chosen = []
      selectedIds.forEach(id => {
        const [svcId, itemIdx] = id.split(':')
        const s = services.find(svc => svc.id === svcId)
        if (!s) return

        const d = selectionData[id] || { qty: 1, price: 0, manualTotal: 0 }
        const qty = parseFloat(d.qty) || 1
        const price = parseFloat(d.price) || 0
        const manualTotal = parseFloat(d.manualTotal) || (qty * price)

        let name = s.name || 'Unnamed Service'
        let items = s.items || []

        if (itemIdx !== undefined) {
          const item = s.items[parseInt(itemIdx)]
          name = `${s.name} - ${item.name}`
          items = [item]
        }

        chosen.push({
          _originalId: id,
          name,
          items,
          qty,
          unitPrice: price,
          manualTotal: manualTotal,
          rowTotal: manualTotal,
          price: manualTotal > 0 ? `₹${manualTotal.toLocaleString('en-IN')}` : '-',
        })
      })

      const payload = { customServices: chosen, wizState, selectedPackage, selectedPackageObj }
      sessionStorage.setItem('nb_returning_from_services', JSON.stringify(payload))
      toast.success('Services confirmed! Proceeding to payment.', { id: 'service-confirm-toast' })
      navigate('/bookings/new', { state: payload })
    } finally {
      setConfirming(false)
    }
  }

  const openAdd = () => { setAddForm({ ...BLANK }); setAddOpen(true) }
  const closeAdd = () => setAddOpen(false)

  const handleAdd = async () => {
    const items = (addForm.items || []).filter(r => r.name.trim())
    if (items.length === 0) return toast.error('Add at least one item')
    setSaving(true)
    try {
      const { data } = await api.post('/services', { name: addForm.name, price: addForm.price, items })
      setServices(prev => [normalize(data), ...prev])
      closeAdd(); toast.success('Service added!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add service')
    } finally { setSaving(false) }
  }

  const openEdit = (s) => {
    setEditTarget(s)
    setEditForm({ name: s.name || '', price: s.price || '', items: s.items ? s.items.map(i => ({ name: i.name })) : [{ name: '' }] })
  }
  const closeEdit = () => { setEditTarget(null); setEditForm(null) }

  const handleUpdate = async () => {
    const items = (editForm.items || []).filter(r => r.name.trim())
    if (items.length === 0) return toast.error('Add at least one item')
    setSaving(true)
    try {
      const { data } = await api.put(`/services/${editTarget.id}`, { name: editForm.name, price: editForm.price, items })
      setServices(prev => prev.map(s => s.id === editTarget.id ? normalize(data) : s))
      closeEdit(); toast.success('Service updated!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update service')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/services/${delTarget.id}`)
      setServices(prev => prev.filter(s => s.id !== delTarget.id))
      if (editTarget?.id === delTarget.id) closeEdit()
      setDelTarget(null); toast.success('Service removed!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete service')
    } finally { setDeleting(false) }
  }

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ background: '#FAF7F2', minHeight: '100vh', padding: `34px 26px ${selectMode ? '100px' : '34px'}` }}>

        {/* ── Back to Booking button (select mode only, replaces old blue banner) ── */}
        {selectMode && (
          <div className="sv-fade" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button className="sv-btn-ghost" onClick={() => navigate(-1)}>
                <Icon name="arrowLeft" size={14} color="#2D6B46" /> Back to Booking
              </button>
              {wizState?.evType && (
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: '#7A8C7E', fontWeight: 600 }}>
                  Event: <strong style={{ color: '#1A4A2E' }}>{wizState.evType}</strong>
                </span>
              )}
            </div>
            {selectedPackage && (
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, color: '#C9A84C', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.3)', borderRadius: 20, padding: '4px 12px' }}>
                📦 {selectedPackage}
              </span>
            )}
          </div>
        )}

        {/* Package price reference banner */}
        {selectMode && selectedPackage && selectedPackageObj && (
          <div className="pkg-price-banner sv-fade">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(201,168,76,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name="pkg" size={18} color="#C9A84C" />
              </div>
              <div>
                <div className="pkg-price-banner-label">Selected Package</div>
                <div className="pkg-price-banner-name">{selectedPackage}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="pkg-price-banner-label">Package Base Price</div>
              <div className="pkg-price-banner-amount">{selectedPackageObj.price || '-'}</div>
              <div className="pkg-price-banner-sublabel">Added to your services total</div>
            </div>
          </div>
        )}

        {/* Page header */}
        <div className="sv-fade" style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 2.6, color: '#C9A84C', textTransform: 'uppercase', marginBottom: 7 }}>
                🌿 Outdoor Event Specialists
              </div>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(28px,4.5vw,40px)', fontWeight: 700, color: '#0F2419', lineHeight: 1.1 }}>
                {selectMode ? 'Choose Your Services' : 'Lawn & Event Services'}
              </h1>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: '#7A8C7E', marginTop: 7 }}>
                {loading ? 'Loading…' : `${services.length} bespoke service${services.length !== 1 ? 's' : ''}`}
                {selectMode
                  ? ` · ${selectedIds.size} selected${servicesTotal > 0 ? ` · ₹${servicesTotal.toLocaleString('en-IN')} services` : ''}`
                  : ' · Weddings, parties & everyday care'}
              </div>
            </div>
            {!selectMode && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                
                <button className="sv-btn-primary" onClick={openAdd}>
                  <Icon name="plus" size={15} color="#fff" /> Add Service
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Error banner */}
        {fetchErr && (
          <div className="sv-error-banner">
            <Icon name="warn" size={18} color="#C0392B" />
            <span>{fetchErr} -</span>
            <button onClick={fetchServices} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C0392B', fontWeight: 700, fontSize: 13, fontFamily: "'DM Sans',sans-serif", textDecoration: 'underline' }}>
              Try again
            </button>
          </div>
        )}

        {/* ── SELECT MODE: Table layout ── */}
        {selectMode && (
          <>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 18 }}>
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} delay={i * 0.06} />)}
              </div>
            ) : services.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', fontFamily: "'DM Sans', sans-serif", color: '#7A8C7E' }}>
                <Icon name="leaf" size={40} color="#E2EDE6" />
                <div style={{ marginTop: 14, fontSize: 15, fontWeight: 600 }}>No services available</div>
              </div>
            ) : (
              <div className="sv-table-wrap sv-fade">
                <table className="sv-table">
                  <thead>
                    <tr>
                      <th style={{ width: 44 }}></th>
                      <th>Service</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Row Total</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((s) => (
                      <ServiceTableRow
                        key={s.id}
                        s={s}
                        selectedIds={selectedIds}
                        onToggle={toggleSelect}
                        selectionData={selectionData}
                        onQtyChange={handleQtyChange}
                        onPriceChange={handlePriceChange}
                        onManualTotalChange={handleManualTotalChange}
                        editingTotals={editingTotals}
                        onToggleEditTotal={toggleEditTotal}
                        editingPrices={editingPrices}
                        onToggleEditPrice={toggleEditPrice}
                        expanded={expandedIds.has(s.id)}
                        onToggleExpand={() => toggleExpand(s.id)}
                      />
                    ))}
                  </tbody>
                  {/* Grand total footer */}
                  {(servicesTotal > 0 || packagePrice > 0) && (
                    <tfoot>
                      {packagePrice > 0 && (
                        <tr style={{ background: '#f5f8ff', borderTop: '2px solid #e8eeff' }}>
                          <td colSpan={5} style={{ padding: '12px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, color: '#0d2461', textAlign: 'right' }}>
                            Package Base ({selectedPackage})
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 700, color: '#0d2461' }}>
                              ₹{packagePrice.toLocaleString('en-IN')}
                            </span>
                          </td>
                          <td></td>
                        </tr>
                      )}
                      {servicesTotal > 0 && (
                        <tr style={{ background: '#fffbf0', borderTop: '1px solid #f0e8c8' }}>
                          <td colSpan={5} style={{ padding: '12px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, color: '#b8891e', textAlign: 'right' }}>
                            Services Subtotal ({selectedIds.size} selected)
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 700, color: '#C9A84C' }}>
                              ₹{servicesTotal.toLocaleString('en-IN')}
                            </span>
                          </td>
                          <td></td>
                        </tr>
                      )}
                      <tr style={{ background: 'linear-gradient(135deg, #0d2461, #1a3a7a)', borderTop: '2px solid rgba(201,168,76,0.4)' }}>
                        <td colSpan={5} style={{ padding: '14px 16px', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 800, color: 'rgba(255,255,255,0.7)', textAlign: 'right', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                          Grand Total
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 700, color: '#C9A84C' }}>
                            ₹{grandTotal.toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </>
        )}

        {/* ── NORMAL MODE: Card grid ── */}
        {!selectMode && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 18, alignItems: 'start' }}>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} delay={i * 0.06} />)
                : services.map((s, i) => (
                  <div key={s.id} className="sv-card sv-fade" style={{ animationDelay: `${i * 0.04}s` }}>
                    <div className="sv-card-btns">
                      <button className="sv-icon-btn edit" title="Edit" onClick={() => openEdit(s)}>
                        <Icon name="edit" size={13} color="#2D6B46" />
                      </button>
                      <button className="sv-icon-btn del" title="Delete" onClick={() => setDelTarget(s)}>
                        <Icon name="trash" size={13} color="#C0392B" />
                      </button>
                    </div>
                    <svg width="54" height="54" viewBox="0 0 60 60" style={{ opacity: .07, position: 'absolute', bottom: -4, right: -4, pointerEvents: 'none' }}>
                      <path fill="#1A4A2E" d="M30 5C18 5 8 15 8 30c0 8 4 15.5 10.5 20C22 32 35 22 52 20c-3-9-12-15-22-15z" />
                    </svg>
                    <span style={{ display: 'inline-block', marginBottom: 14, background: '#E8F4EE', color: '#2D6B46', fontSize: 10.5, fontWeight: 700, padding: '3px 11px', borderRadius: 20, fontFamily: "'DM Sans', sans-serif" }}>
                      {(s.items || []).length} item{(s.items || []).length !== 1 ? 's' : ''}
                    </span>
                    <div style={{ width: 50, height: 50, borderRadius: 13, marginBottom: 14, background: '#E8F4EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={s.icon || 'list'} size={24} color="#2D6B46" />
                    </div>
                    <div style={{ flex: 1, marginBottom: 14 }}>
                      {s.name && <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 19, fontWeight: 700, color: '#1A4A2E', marginBottom: 4, lineHeight: 1.2 }}>{s.name}</div>}
                      {s.price && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11.5, fontWeight: 800, color: '#C9A84C', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.price.startsWith('₹') ? s.price : `₹${s.price}`}</div>}
                      <div style={{ height: 1, background: '#f0f5f1', marginBottom: 12 }} />
                      {(s.items || []).slice(0, 5).map((item, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '6px 0', borderBottom: i < Math.min((s.items||[]).length,5) - 1 ? '1px solid #f0f5f1' : 'none' }}>
                          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: '#1A4A2E' }}>{item.name}</span>
                        </div>
                      ))}
                      {(s.items||[]).length > 5 && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11.5, color: '#7A8C7E', marginTop: 7, fontStyle: 'italic' }}>+{(s.items||[]).length - 5} more…</div>}
                    </div>
                    <div style={{ height: 1, background: '#E2EDE6', marginBottom: 13 }} />
                    <button onClick={() => openEdit(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, color: '#2D6B46', padding: '4px 0', borderBottom: '1.5px dashed #E2EDE6', transition: 'color .15s, border-color .15s' }}
                      onMouseEnter={e => { e.currentTarget.style.color = '#1A4A2E'; e.currentTarget.style.borderBottomColor = '#2D6B46' }}
                      onMouseLeave={e => { e.currentTarget.style.color = '#2D6B46'; e.currentTarget.style.borderBottomColor = '#E2EDE6' }}
                    >Edit details →</button>
                  </div>
                ))
              }
              {!loading && <AddCard onClick={openAdd} />}
            </div>
            {!loading && services.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 20px', fontFamily: "'DM Sans', sans-serif", color: '#7A8C7E' }}>
                <Icon name="leaf" size={40} color="#E2EDE6" />
                <div style={{ marginTop: 14, fontSize: 15, fontWeight: 600 }}>No services yet</div>
                <div style={{ fontSize: 12.5, marginTop: 6 }}>Add one using the button above</div>
              </div>
            )}
          </>
        )}

        {/* ADD modal */}
        <Modal open={addOpen} onClose={closeAdd} title="Add Service Items" subtitle="Enter each item name">
          <ServiceForm form={addForm} onChange={setAddForm} />
          <div className="sv-modal-actions">
            <button className="sv-btn-primary" onClick={handleAdd} disabled={saving}>
              {saving ? <><div className="sv-spinner" /> Saving…</> : <><Icon name="check" size={14} color="#fff" /> Save Service</>}
            </button>
            <button className="sv-btn-ghost" onClick={closeAdd} disabled={saving}>Cancel</button>
          </div>
        </Modal>

        {/* EDIT modal */}
        <Modal open={!!editTarget && !delTarget} onClose={closeEdit} title="Edit Service" subtitle="Update item names">
          {editForm && (
            <>
              <ServiceForm form={editForm} onChange={setEditForm} />
              <div className="sv-modal-actions">
                <button className="sv-btn-primary" onClick={handleUpdate} disabled={saving}>
                  {saving ? <><div className="sv-spinner" /> Saving…</> : <><Icon name="check" size={14} color="#fff" /> Save Changes</>}
                </button>
                <button className="sv-btn-ghost" onClick={closeEdit} disabled={saving}>Cancel</button>
                <button className="sv-btn-danger" onClick={() => setDelTarget(editTarget)} disabled={saving}>
                  <Icon name="trash" size={13} color="#C0392B" /> Delete
                </button>
              </div>
            </>
          )}
        </Modal>

        {/* DELETE modal */}
        {delTarget && <DeleteModal service={delTarget} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} />}
      </div>

      {/* ── Selection tray (fixed bottom) ── */}
      {selectMode && (
        <div className="sv-select-tray">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ background: selectedIds.size > 0 ? '#C9A84C' : 'rgba(255,255,255,0.1)', color: selectedIds.size > 0 ? '#0F2419' : 'rgba(255,255,255,0.5)', fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 13, padding: '5px 14px', borderRadius: 20, transition: 'all 0.2s' }}>
              {selectedIds.size === 0 ? 'No services selected' : `${selectedIds.size} service${selectedIds.size !== 1 ? 's' : ''} selected`}
            </div>
            {(servicesTotal > 0 || packagePrice > 0) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {packagePrice > 0 && <><span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>Pkg</span><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 700, color: 'rgba(201,168,76,0.75)' }}>₹{packagePrice.toLocaleString('en-IN')}</span></>}
                {packagePrice > 0 && servicesTotal > 0 && <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 14 }}>+</span>}
                {servicesTotal > 0 && <><span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>Svcs</span><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 700, color: 'rgba(201,168,76,0.75)' }}>₹{servicesTotal.toLocaleString('en-IN')}</span></>}
                {packagePrice > 0 && servicesTotal > 0 && <><span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 14 }}>=</span><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: '#C9A84C' }}>₹{grandTotal.toLocaleString('en-IN')}</span></>}
                {!(packagePrice > 0 && servicesTotal > 0) && grandTotal > 0 && <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: '#C9A84C' }}>₹{grandTotal.toLocaleString('en-IN')}</span>}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
            <button className="sv-btn-ghost" onClick={() => navigate(-1)} disabled={confirming} style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.6)' }}>Cancel</button>
            <button className="sv-btn-gold" onClick={handleConfirmSelection} disabled={selectedIds.size === 0 || confirming}>
              {confirming ? <><div className="sv-spinner" /> Saving…</> : <><Icon name="check" size={15} color="#0F2419" /> Confirm {selectedIds.size > 0 ? `(${selectedIds.size})` : ''} &amp; Go to Payment</>}
            </button>
          </div>
        </div>
      )}
    </>
  )
}