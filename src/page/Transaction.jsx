import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import authService from '../auth/authService';
import ApiConstants from '../api/constand.jsx';
import { OpenCashModal, CloseCashModal } from '../components/CashSessionModals';
import {
    Search, Plus, Edit2, Trash2, Eye, ShoppingCart, ArrowLeft, X, Minus,
    RotateCcw, Tag, Gift, ChevronLeft, ChevronRight, User, UserPlus,
    Briefcase, Check, Package, Calendar, CreditCard,
    DollarSign, RefreshCw, ChevronDown, Sun, Moon, Printer, Scale, Lock
} from 'lucide-react';

const API_BASE_URL = ApiConstants.apiurl;


const getImageUrl = (p) => {
    if (!p) return null;
    if (p.startsWith('http')) return p;
    let c = p.startsWith('/') ? p.substring(1) : p;
    if (c.startsWith('Images/')) c = c.substring(7);
    return ApiConstants.getImageUrl(c);
};

// ── THEMES ─────────────────────────────────────────────────────────────────────
const DARK = {
    bg: '#0d1117', surface: '#161b22', card: '#21262d', border: '#30363d',
    borderLight: '#21262d', accent: '#58a6ff', green: '#3fb950', red: '#f85149',
    orange: '#d29922', purple: '#bc8cff', text: '#e6edf3', textMuted: '#8b949e',
    textFaint: '#484f58', shadow: 'rgba(0,0,0,0.5)', wholesale: '#f97316', retail: '#22d3ee',
};
const LIGHT = {
    bg: '#f0f4f8', surface: '#ffffff', card: '#f8fafc', border: '#e2e8f0',
    borderLight: '#f1f5f9', accent: '#2563eb', green: '#16a34a', red: '#dc2626',
    orange: '#d97706', purple: '#7c3aed', text: '#1e293b', textMuted: '#64748b',
    textFaint: '#cbd5e1', shadow: 'rgba(15,23,42,0.08)', wholesale: '#ea580c', retail: '#0891b2',
};

const makeCSS = (T) => `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Outfit:wght@300;400;500;600;700;800&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
::-webkit-scrollbar { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: ${T.surface}; }
::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 3px; }
input, select, textarea, button { font-family: 'Outfit', sans-serif; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes slideDown { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
@keyframes pop { 0%{transform:scale(0.96);opacity:0} 100%{transform:scale(1);opacity:1} }
.spin { animation: spin 0.9s linear infinite; }
.slide-down { animation: slideDown 0.18s ease; }
.pop { animation: pop 0.15s ease; }
`;

const fmt = (n) => `$${(parseFloat(n) || 0).toFixed(2)}`;
const getProductUnitSummary = (product) => {
    const packageUnit = product?.packageUnit || '';
    const stockUnit = product?.stockUnit || product?.unit || '';
    const unitsPerPackage = parseFloat(product?.unitsPerPackage || 0) || 0;

    if (packageUnit && unitsPerPackage > 0) {
        return `1 ${packageUnit} = ${unitsPerPackage} ${stockUnit || 'unit'}${stockUnit ? '' : 's'}`;
    }

    if (stockUnit) {
        return `Sold by ${stockUnit}`;
    }

    return 'Single unit sale';
};
const calcLine = (qty, price, disc) => {
    const q = parseFloat(qty) || 0, p = parseFloat(price) || 0, d = Math.min(parseFloat(disc) || 0, 100);
    const sub = q * p, da = sub * d / 100;
    return { subtotal: sub, discountAmt: da, final: Math.max(sub - da, 0) };
};

// ── SHARED COMPONENTS ──────────────────────────────────────────────────────────
const Inp = ({ label, value, onChange, T, required }) => (
    <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}{required && ' *'}</div>
        <input value={value} onChange={e => onChange(e.target.value)} style={{
            width: '100%', padding: '10px 13px', background: T.bg,
            border: `1.5px solid ${T.border}`, borderRadius: 9, color: T.text, fontSize: 14, outline: 'none',
        }}
            onFocus={e => e.target.style.borderColor = T.accent}
            onBlur={e => e.target.style.borderColor = T.border}
        />
    </div>
);

const IconBtn = ({ icon: Icon, color, bg, onClick, title }) => (
    <button onClick={onClick} title={title} style={{
        width: 31, height: 31, border: 'none', borderRadius: 7,
        background: bg, color, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'filter 0.12s, transform 0.12s',
    }}
        onMouseEnter={e => { e.currentTarget.style.filter = 'brightness(1.15)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={e => { e.currentTarget.style.filter = 'none'; e.currentTarget.style.transform = 'none'; }}
    >
        <Icon size={14} />
    </button>
);

const PageBtn = ({ children, disabled, active, onClick, T }) => (
    <button onClick={onClick} disabled={disabled} style={{
        minWidth: 33, height: 33, border: `1.5px solid ${active ? T.accent : T.border}`,
        borderRadius: 7, background: active ? `${T.accent}20` : T.surface,
        color: active ? T.accent : disabled ? T.textFaint : T.text,
        cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 13,
        fontWeight: active ? 700 : 400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 9px',
    }}>{children}</button>
);

const QtyBtn = ({ children, onClick, disabled, T }) => (
    <button onClick={onClick} disabled={disabled} style={{
        width: 27, height: 27, border: `1.5px solid ${T.border}`, borderRadius: 6,
        background: disabled ? T.borderLight : T.surface, color: disabled ? T.textFaint : T.text,
        cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{children}</button>
);

// ── WHOLESALE / RETAIL TOGGLE ─────────────────────────────────────────────────
const PriceModeToggle = ({ mode, onChange, T }) => (
    <div style={{
        display: 'flex', gap: 8, marginBottom: 16, padding: 6,
        background: `${T.card}CC`, border: `1px solid ${T.border}`,
        borderRadius: 12, boxShadow: `inset 0 1px 0 rgba(255,255,255,.04)`
    }}>
        {[{ key: 'retail', label: '🏪 Retail', color: T.retail }, { key: 'wholesale', label: '📦 Wholesale', color: T.wholesale }].map(({ key, label, color }) => (
            <button key={key} onClick={() => onChange(key)} style={{
                flex: 1, padding: '10px 8px', border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 800,
                background: mode === key ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'transparent',
                color: mode === key ? '#fff' : T.textMuted, borderRadius: 9,
                transition: 'all 0.18s', letterSpacing: '0.02em', boxShadow: mode === key ? `0 8px 18px ${color}44` : 'none'
            }}>{label}</button>
        ))}
    </div>
);

// ── MANAGE MODAL ───────────────────────────────────────────────────────────────
const ManageModal = ({ type, item, onClose, onSaved, onDeleted, T }) => {
    const isEdit = !!item;
    const blank = type === 'customer' ? { customerName: '', phone: '', address: '' } : { staffName: '', phone: '', position: '' };
    const [form, setForm] = useState(isEdit ? { ...item } : blank);
    const [saving, setSaving] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const idKey = type === 'customer' ? 'customerID' : 'staffID';
    const nameKey = type === 'customer' ? 'customerName' : 'staffName';
    const url = `${API_BASE_URL}/${type === 'customer' ? 'Customer' : 'Staff'}`;

    const save = async () => {
        setSaving(true);
        try {
            const r = await fetch(isEdit ? `${url}/${item[idKey]}` : url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            if (r.ok) { const d = await r.json(); onSaved(d, isEdit); onClose(); }
        } catch { }
        setSaving(false);
    };

    const del = async () => {
        setDeleting(true);
        try {
            const r = await fetch(`${url}/${item[idKey]}`, { method: 'DELETE' });
            if (r.ok) { onDeleted(item[idKey]); onClose(); }
        } catch { }
        setDeleting(false);
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }} onClick={onClose}>
            <div className="pop" onClick={e => e.stopPropagation()} style={{
                background: T.surface, border: `1.5px solid ${T.border}`, borderRadius: 14,
                padding: 28, width: 400, maxWidth: '92vw', boxShadow: `0 20px 60px ${T.shadow}`,
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <UserPlus size={18} color={T.accent} />
                        <span style={{ fontWeight: 800, fontSize: 16, color: T.text }}>
                            {isEdit ? 'Edit' : 'Add'} {type === 'customer' ? 'Customer' : 'Staff'}
                        </span>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer' }}><X size={18} /></button>
                </div>

                {type === 'customer' ? <>
                    <Inp T={T} label="Full Name" required value={form.customerName || ''} onChange={v => setForm(p => ({ ...p, customerName: v }))} />
                    <Inp T={T} label="Phone" value={form.phone || ''} onChange={v => setForm(p => ({ ...p, phone: v }))} />
                    <Inp T={T} label="Address" value={form.address || ''} onChange={v => setForm(p => ({ ...p, address: v }))} />
                </> : <>
                    <Inp T={T} label="Staff Name" required value={form.staffName || ''} onChange={v => setForm(p => ({ ...p, staffName: v }))} />
                    <Inp T={T} label="Phone" value={form.phone || ''} onChange={v => setForm(p => ({ ...p, phone: v }))} />
                    <Inp T={T} label="Position" value={form.position || ''} onChange={v => setForm(p => ({ ...p, position: v }))} />
                </>}

                {confirm ? (
                    <div style={{ background: `${T.red}12`, border: `1px solid ${T.red}44`, borderRadius: 9, padding: '12px 14px', marginTop: 12 }}>
                        <div style={{ fontSize: 13, color: T.red, fontWeight: 700, marginBottom: 10 }}>Delete {form[nameKey]}?</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => setConfirm(false)} style={{ flex: 1, padding: '8px', background: T.card, border: `1px solid ${T.border}`, borderRadius: 7, color: T.textMuted, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
                            <button onClick={del} disabled={deleting} style={{ flex: 1, padding: '8px', background: T.red, border: 'none', borderRadius: 7, color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
                                {deleting ? 'Deleting...' : 'Confirm Delete'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: 9, marginTop: 16 }}>
                        {isEdit && (
                            <button onClick={() => setConfirm(true)} style={{ padding: '10px 13px', background: `${T.red}15`, border: `1px solid ${T.red}44`, borderRadius: 8, color: T.red, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <Trash2 size={15} />
                            </button>
                        )}
                        <button onClick={onClose} style={{ flex: 1, padding: '10px', background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8, color: T.textMuted, cursor: 'pointer', fontSize: 14 }}>Cancel</button>
                        <button onClick={save} disabled={saving} style={{ flex: 2, padding: '10px', background: T.accent, border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>
                            {saving ? 'Saving...' : isEdit ? 'Save Changes' : `Add ${type === 'customer' ? 'Customer' : 'Staff'}`}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

// ── SEARCHABLE SELECT ──────────────────────────────────────────────────────────
const SearchableSelect = ({ label, icon: Icon, items, value, onChange, onManage, displayKey, valueKey, placeholder, color, T }) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);

    useEffect(() => {
        const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, []);

    const filtered = items.filter(i => (i[displayKey] || '').toLowerCase().includes(search.toLowerCase()));
    const selected = items.find(i => String(i[valueKey]) === String(value));

    return (
        <div ref={ref} style={{ marginBottom: 11, position: 'relative' }}>
            <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</div>
            <div onClick={() => setOpen(o => !o)} style={{
                display: 'flex', alignItems: 'center', gap: 9, padding: '10px 13px',
                background: T.card, border: `1.5px solid ${open ? (color || T.accent) : T.border}`,
                borderRadius: 9, cursor: 'pointer', transition: 'border-color 0.15s',
                boxShadow: open ? `0 0 0 3px ${(color || T.accent)}22` : 'none',
            }}>
                <Icon size={15} color={selected ? (color || T.accent) : T.textFaint} />
                <span style={{ flex: 1, fontSize: 14, color: selected ? T.text : T.textMuted, fontWeight: selected ? 500 : 400 }}>
                    {selected ? selected[displayKey] : placeholder}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {selected && onManage && (
                        <button onClick={e => { e.stopPropagation(); onManage('edit', selected); }} style={{
                            padding: '3px 8px', background: `${T.accent}20`, border: 'none', borderRadius: 5,
                            color: T.accent, cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 3,
                        }}>
                            <Edit2 size={10} /> Edit
                        </button>
                    )}
                    <ChevronDown size={14} color={T.textMuted} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </div>
            </div>

            {open && (
                <div className="slide-down" style={{
                    position: 'absolute', top: 'calc(100% + 5px)', left: 0, right: 0,
                    background: T.surface, border: `1.5px solid ${T.border}`, borderRadius: 10,
                    zIndex: 1000, overflow: 'hidden', boxShadow: `0 10px 36px ${T.shadow}`,
                }}>
                    <div style={{ padding: 8, borderBottom: `1px solid ${T.border}`, display: 'flex', gap: 6 }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <Search size={13} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: T.textMuted }} />
                            <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
                                placeholder={`Search ${label.toLowerCase()}...`} onClick={e => e.stopPropagation()}
                                style={{ width: '100%', padding: '7px 9px 7px 28px', background: T.card, border: `1px solid ${T.border}`, borderRadius: 7, color: T.text, fontSize: 13, outline: 'none' }} />
                        </div>
                        {onManage && (
                            <button onClick={e => { e.stopPropagation(); setOpen(false); onManage('add', null); }} style={{
                                padding: '7px 11px', background: color || T.accent, border: 'none', borderRadius: 7,
                                color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700,
                            }}><Plus size={13} /> New</button>
                        )}
                    </div>
                    <div style={{ maxHeight: 210, overflowY: 'auto' }}>
                        {!filtered.length
                            ? <div style={{ padding: '14px', color: T.textMuted, fontSize: 13, textAlign: 'center' }}>No results</div>
                            : filtered.map(item => {
                                const isSel = String(item[valueKey]) === String(value);
                                return (
                                    <div key={item[valueKey]} style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '10px 14px', cursor: 'pointer', fontSize: 14,
                                        background: isSel ? `${color || T.accent}18` : 'transparent',
                                        color: isSel ? (color || T.accent) : T.text, transition: 'background 0.1s',
                                    }}
                                        onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = T.card; }}
                                        onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}
                                        onClick={() => { onChange(String(item[valueKey])); setOpen(false); setSearch(''); }}
                                    >
                                        <span>{item[displayKey]}</span>
                                        {isSel && <Check size={14} />}
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}
        </div>
    );
};

// ── PRODUCT CARD ───────────────────────────────────────────────────────────────
const ProductCard = React.memo(({ product, onAdd, priceMode, T }) => {
    const hasPromo = product.hasPromotion || false;
    const retailP = parseFloat(product.retailPrice || product.price) || 0;
    const wholesaleP = parseFloat(product.wholesalePrice || product.price) || 0;
    const activePrice = priceMode === 'wholesale' ? wholesaleP : retailP;
    const orig = parseFloat(product.price) || 0;
    const disc = product.discountedPrice ? parseFloat(product.discountedPrice) : activePrice;
    const pct = hasPromo && product.discountValue ? Math.min(product.discountValue, 100) : 0;
    const isBXGY = product.discountType === 'buy_x_get_y';
    const oos = product.stockQuantity <= 0;
    const isWholesale = priceMode === 'wholesale';
    const unit = product.unit || '';

    return (
        <button onClick={() => !oos && onAdd(product, priceMode)} disabled={oos}
            style={{
                padding: 12, border: `1.5px solid ${hasPromo ? T.accent + '88' : isWholesale ? T.wholesale + '88' : T.border}`,
                borderRadius: 11, background: oos ? T.borderLight : T.surface,
                cursor: oos ? 'not-allowed' : 'pointer', textAlign: 'left',
                opacity: oos ? 0.55 : 1, position: 'relative', width: '100%',
                transition: 'transform 0.13s, box-shadow 0.13s, border-color 0.13s',
            }}
            onMouseEnter={e => { if (!oos) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 6px 20px ${T.shadow}`; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
        >
            {/* Price mode badge */}
            <div style={{ position: 'absolute', top: 7, left: 7, padding: '2px 7px', background: isWholesale ? T.wholesale : T.retail, borderRadius: 5, fontSize: 9, fontWeight: 800, color: '#fff', zIndex: 1 }}>
                {isWholesale ? 'WS' : 'RT'}
            </div>

            {hasPromo && !isBXGY && pct > 0 && (
                <div style={{ position: 'absolute', top: 7, right: 7, padding: '3px 8px', background: T.red, borderRadius: 6, fontSize: 11, fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 3, zIndex: 1 }}>
                    <Tag size={9} /> -{Math.round(pct)}%
                </div>
            )}
            {isBXGY && (
                <div style={{ position: 'absolute', top: 7, right: 7, padding: '3px 8px', background: T.green, borderRadius: 6, fontSize: 10, fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 3, zIndex: 1 }}>
                    <Gift size={9} /> B{product.buyQty}G{product.freeQty}
                </div>
            )}
            <div style={{ width: '100%', height: 96, borderRadius: 8, marginBottom: 9, overflow: 'hidden', background: T.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {getImageUrl(product.image)
                    ? <img src={getImageUrl(product.image)} alt={product.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                    : <Package size={28} color={T.textFaint} />}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.text, marginBottom: 3, lineHeight: 1.35, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{product.productName}</div>
            {unit && <div style={{ fontSize: 10, color: T.accent, marginBottom: 3, fontWeight: 700 }}>📦 {unit}</div>}
            <div style={{ fontSize: 9.5, color: T.textMuted, marginBottom: 4, lineHeight: 1.4 }}>{getProductUnitSummary(product)}</div>
            {hasPromo && product.promotionName && <div style={{ fontSize: 10, color: T.accent, marginBottom: 4, fontWeight: 600 }}>✦ {product.promotionName}</div>}
            <div style={{ fontSize: 10, color: T.textMuted, marginBottom: 7 }}>{product.stockQuantity} in stock</div>

            {/* Prices */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: `${T.retail}22`, color: T.retail, fontWeight: 700 }}>RT</span>
                    <span style={{ fontSize: 13, color: isWholesale ? T.textMuted : T.green, fontWeight: isWholesale ? 500 : 800, fontFamily: 'JetBrains Mono' }}>{fmt(retailP)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: `${T.wholesale}22`, color: T.wholesale, fontWeight: 700 }}>WS</span>
                    <span style={{ fontSize: 13, color: isWholesale ? T.green : T.textMuted, fontWeight: isWholesale ? 800 : 500, fontFamily: 'JetBrains Mono' }}>{fmt(wholesaleP)}</span>
                </div>
            </div>
        </button>
    );
});
ProductCard.displayName = 'ProductCard';

// ── CART ITEM ──────────────────────────────────────────────────────────────────
const CartItem = React.memo(({ item, onQty, onRemove, onUnitChange, T }) => {
    const qty = parseFloat(item.quantity) || 0;
    const free = item.freeQty || 0;
    const { discountAmt, final } = calcLine(qty, item.price, item.isBuyXGetY ? 0 : item.discount);
    const discUnit = item.price * (1 - (item.discount || 0) / 100);
    const isWholesale = item.priceMode === 'wholesale';

    return (
        <div className="pop" style={{ display: 'flex', flexDirection: 'column', padding: '10px 12px', marginBottom: 7, background: T.card, borderRadius: 10, border: `1.5px solid ${item.isPromotion ? T.accent + '55' : isWholesale ? T.wholesale + '55' : T.border}` }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ width: 42, height: 42, borderRadius: 7, overflow: 'hidden', flexShrink: 0, background: T.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {getImageUrl(item.image) ? <img src={getImageUrl(item.image)} alt={item.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} /> : <Package size={17} color={T.textFaint} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.productName}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                        <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: isWholesale ? `${T.wholesale}25` : `${T.retail}25`, color: isWholesale ? T.wholesale : T.retail, fontWeight: 700 }}>
                            {isWholesale ? '📦 Wholesale' : '🏪 Retail'}
                        </span>
                        {item.availableUnits?.length > 1 ? <select value={item.unit} onChange={e => onUnitChange(item.cartKey, e.target.value)} style={{ fontSize: 10, color: T.text, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 4, padding: '2px 4px' }}>
                            {item.availableUnits.map(unit => <option key={unit.unitName} value={unit.unitName}>{unit.unitName}</option>)}
                        </select> : item.unit && <span style={{ fontSize: 10, color: T.textMuted }}>/ {item.unit}</span>}
                    </div>
                    <div style={{ fontSize: 11, color: T.textMuted }}>
                        {item.isBuyXGetY
                            ? <span>{fmt(item.price)} × {qty} <span style={{ color: T.green, fontWeight: 700 }}>+ {free} FREE</span></span>
                            : item.discount > 0
                                ? <><span style={{ textDecoration: 'line-through', marginRight: 5 }}>{fmt(item.price)}</span><span style={{ color: T.green, fontWeight: 600 }}>{fmt(discUnit)}</span></>
                                : fmt(item.price)}
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                    <QtyBtn T={T} onClick={() => onQty(item.cartKey, -1)} disabled={qty <= 1}><Minus size={11} /></QtyBtn>
                    <span style={{ minWidth: 24, textAlign: 'center', fontSize: 13, fontWeight: 800, color: T.text, fontFamily: 'JetBrains Mono' }}>{qty}</span>
                    <QtyBtn T={T} onClick={() => onQty(item.cartKey, 1)}><Plus size={11} /></QtyBtn>
                </div>
                <span style={{ fontWeight: 800, fontSize: 14, color: T.green, minWidth: 58, textAlign: 'right', fontFamily: 'JetBrains Mono', flexShrink: 0 }}>{fmt(final)}</span>
                <button onClick={() => onRemove(item.cartKey)} style={{ width: 26, height: 26, border: 'none', borderRadius: 6, background: `${T.red}18`, color: T.red, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><X size={12} /></button>
            </div>
            {item.isBuyXGetY && free > 0 && (
                <div style={{ marginTop: 8, padding: '6px 10px', background: `${T.green}18`, border: `1px solid ${T.green}33`, borderRadius: 7, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Gift size={12} color={T.green} />
                    <span style={{ fontSize: 11, color: T.green, fontWeight: 700 }}>🎁 {free} item{free > 1 ? 's' : ''} FREE · Total in bag: {qty + free}</span>
                </div>
            )}
            {!item.isBuyXGetY && item.discount > 0 && discountAmt > 0 && (
                <div style={{ marginTop: 5, textAlign: 'right', fontSize: 11, color: T.red, fontFamily: 'JetBrains Mono' }}>-{fmt(discountAmt)} ({Math.round(item.discount)}% off)</div>
            )}
        </div>
    );
});
CartItem.displayName = 'CartItem';

// ── INVOICE PRINTER (shared function) ─────────────────────────────────────────
const buildInvoiceHTML = (sale, exchangeRate) => {
    const customer = sale.customers || {};
    const staffMember = sale.staff || {};
    const cartItems = sale.saleDetails || [];
    const totalAmount = cartItems.reduce((s, d) => s + calcLine(d.quantity, d.price, d.discount).final, 0);

    const itemsHTML = cartItems.map((item, index) => {
        const subtotal = item.quantity * item.price;
        const discountAmount = subtotal * ((item.discount || 0) / 100);
        const finalAmount = subtotal - discountAmount;
        const unitLabel = item.unit ? ` (${item.unit})` : '';
        const modeLabel = item.priceMode === 'wholesale' ? ' [WS]' : '';
        return `
        <tr>
          <td class="text-center">${index + 1}</td>
          <td class="text-left">${item.productName || 'Item ' + (index + 1)}${unitLabel}${modeLabel}</td>
          <td class="text-center">${item.quantity}</td>
          <td class="text-right">$${item.price.toFixed(2)}</td>
          <td class="text-right">$${finalAmount.toFixed(2)}</td>
        </tr>`;
    }).join('');

    const emptyRows = Array.from({ length: Math.max(0, 10 - cartItems.length) })
        .map(() => `<tr class="empty-row"><td></td><td></td><td></td><td></td><td></td></tr>`).join('');

    const halfInvoice = `
    <div class="invoice-half">
      <div class="company-header">
        <div class="logo-container"></div>
        <div class="header-right">
          <div class="invoice-title">INVOICE</div>
          <div class="company-info">
            <div><strong>អាសយដ្ឋាន:</strong> ភូមិថ្មី ឃុំស្វាយដង្គំ ស្រុកសៀមរាប ខេត្តសៀមរាប</div>
            <div><strong>លេខទូរសព្ទ:</strong> 011 990 489 / 096 7670 085</div>
          </div>
        </div>
      </div>
      <div class="info-section">
        <div class="customer-info">
          <div class="info-row"><span class="info-label">ឈ្មោះអតិថិជន / Customer:</span><span class="info-value">${customer.customerName || '—'}</span></div>
          <div class="info-row"><span class="info-label">អាសយដ្ឋាន:</span><span class="info-value">${customer.address || '—'}</span></div>
          <div class="info-row"><span class="info-label">លេខទូរសព្ទ:</span><span class="info-value">${customer.phone || '—'}</span></div>
        </div>
        <div class="invoice-info">
          <div class="info-row"><span class="info-label">Invoice NO:</span><span class="info-value">${sale.invoiceNo || '—'}</span></div>
          <div class="info-row"><span class="info-label">Date:</span><span class="info-value">${new Date(sale.saleDate).toLocaleDateString('en-GB')}</span></div>
          <div class="info-row"><span class="info-label">Payment:</span><span class="info-value">${sale.paymentMethod || '—'}</span></div>
          <div class="info-row"><span class="info-label">Sale man:</span><span class="info-value">${staffMember.staffName || '—'}</span></div>
          <div class="info-row"><span class="info-label">Type:</span><span class="info-value">${sale.saleType === 'wholesale' ? '📦 Wholesale' : '🏪 Retail'}</span></div>
        </div>
      </div>
      <table>
        <thead><tr>
          <th class="col-no">លរ<br/>No.</th>
          <th class="col-description">បរិយាយ<br/>Description</th>
          <th class="col-qty">បរិមាណ<br/>QTY</th>
          <th class="col-price">ថ្លៃតម្លៃ<br/>Price</th>
          <th class="col-amount">ថ្លៃទំនិញ<br/>Amount</th>
        </tr></thead>
        <tbody>${itemsHTML}${emptyRows}</tbody>
        <tfoot><tr class="total-row">
          <td colspan="4" class="text-right"><strong>Total:</strong></td>
          <td class="text-right"><strong>$ ${totalAmount.toFixed(2)}</strong></td>
        </tr></tfoot>
      </table>
      <div class="footer">
        <div class="signature-section">
          <div class="signature-box"><div class="signature-line"></div><div class="signature-label">ហត្ថលេខាអតិថិជន</div></div>
          <div class="signature-box"><div class="signature-line"></div><div class="signature-label">ហត្ថលេខាអ្នកលក់</div></div>
        </div>
      </div>
    </div>`;

    return `<!DOCTYPE html><html><head>
  <meta charset="UTF-8">
  <title>Invoice - ${sale.invoiceNo || ''}</title>
  <style>
    @media print { @page { size: A4 landscape; margin: 0; } body { margin: 0; padding: 0; } .no-print { display: none !important; } }
    body { font-family: 'Khmer OS Siemreap','Khmer OS Battambang','Khmer OS','Noto Sans Khmer',Arial,sans-serif; margin:0;padding:0;background:#f0f0f0;color:#000; }
    .page-container { width:297mm;height:210mm;margin:0 auto;background:white;box-shadow:0 0 10px rgba(0,0,0,.2);display:flex;flex-direction:row;overflow:hidden; }
    .invoice-half { width:50%;height:100%;padding:8mm 10mm;box-sizing:border-box;border-right:2px dashed #999;display:flex;flex-direction:column;overflow:hidden; }
    .invoice-half:last-child { border-right:none; }
    .company-header { display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #ddd;flex-shrink:0; }
    .header-right { flex:1; display:flex; flex-direction:column; align-items:flex-end; text-align:right; }
    .invoice-title { font-size:22px;font-weight:bold;margin-bottom:6px; }
    .company-info { font-size:10px;line-height:1.4; text-align:center; width:100%; max-width:280px; margin:0 auto; }
    .info-section { display:flex;justify-content:space-between;margin-bottom:10px;font-size:10px;gap:15px;flex-shrink:0; }
    .customer-info { flex:1; }
    .invoice-info { flex:1; text-align:right; }
    .info-row { margin-bottom:4px;line-height:1.4; display:flex; gap:6px; align-items:baseline; justify-content:flex-start; }
    .invoice-info .info-row { justify-content:flex-end; }
    .info-label { white-space:nowrap; }
    .info-value { font-weight:600; }
    table { width:100%;border-collapse:collapse;margin-bottom:6px;font-size:11px;table-layout:fixed;border:2px solid #000; }
    th,td { border:none;padding:1px 4px;line-height:1.0; }
    th { background-color:transparent;color:#999;font-weight:bold;text-align:center;border:2px solid #000;padding:6px 4px;height:20px;line-height:1.2; }
    .col-no { width:6%;font-size:11px; }
    .col-description { width:48%;font-size:11px;font-weight:normal; }
    .col-qty { width:10%;font-size:11px; }
    .col-price { width:16%;text-align:center;font-size:11px;font-weight:normal; }
    .col-amount { width:20%;text-align:center;font-size:11px;font-weight:normal; }
    .text-center { text-align:center; } .text-left { text-align:left; } .text-right { text-align:right; }
    tbody td { padding-top:8px; }
    .empty-row td { height:25px;padding:0;line-height:1;border:none; }
    .total-row td { font-weight:bold;font-size:12px;padding:5px 8px;border:2px solid #000;border-top:2px solid #000;height:auto; }
    .total-row td:last-child { font-size:13px;font-weight:900; }
    .footer { margin-top:auto;padding-top:8px;flex-shrink:0; }
    .signature-section { display:flex;justify-content:space-between;padding:0 20px;font-size:9px; }
    .signature-box { text-align:center;width:45%; }
    .signature-line { width:100%;border-top:1px solid #000;margin:25px 0 4px; }
    .signature-label { font-size:9px; }
    .print-button { position:fixed;top:20px;right:20px;padding:10px 20px;background:#1a237e;color:white;border:none;border-radius:4px;cursor:pointer;z-index:1000; }
    @media print { .page-container { box-shadow:none;margin:0; } body { background:white; } }
  </style>
</head>
<body>
  <button class="print-button no-print" onclick="window.print()">🖨️ Print Invoice</button>
  <div class="page-container">${halfInvoice}${halfInvoice}</div>
</body></html>`;
};

const openInvoicePrint = (sale, exchangeRate, autoprint = true) => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(buildInvoiceHTML(sale, exchangeRate));
    win.document.close();
    if (autoprint) {
        win.onload = () => setTimeout(() => { win.print(); win.onafterprint = () => win.close(); }, 600);
    }
};

// (CashDrawerPanel removed)

const CloseSessionButton = ({ T, toast_ }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [previewData, setPreviewData] = useState(null);
    const [busy, setBusy] = useState(false);
    const [cashCloseNote, setCashCloseNote] = useState('');
    const [cashClosePasscode, setCashClosePasscode] = useState('');
    const [isCashOpen, setIsCashOpen] = useState(false);
    const [loadingState, setLoadingState] = useState(true);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/OpeningCash/active`);
                const data = res.ok ? await res.json() : null;
                setIsCashOpen(data?.isOpen || false);
            } catch (e) {
                setIsCashOpen(false);
            }
            setLoadingState(false);
        };
        checkStatus();
    }, []);

    const checkAndOpen = async () => {
        setBusy(true);
        try {
            if (isCashOpen) {
                // Fetch preview data for closing
                try {
                    const countRes = await fetch(`${API_BASE_URL}/Sale/count`);
                    const countData = await countRes.json();
                    setPreviewData({ count: countData.count || 0, total: countData.total || 0 });
                } catch (e) {
                    setPreviewData({ count: 0, total: 0 });
                }
                setIsOpen(true);
            } else {
                toast_('No active cash session to close', 'error');
            }
        } catch (e) {
            toast_('Unable to verify cash session status', 'error');
        }
        setBusy(false);
    };

    const handleCloseSession = async () => {
        if (!/^\d{6}$/.test(cashClosePasscode)) {
            toast_('Passcode must be 6 digits', 'error');
            return;
        }

        setBusy(true);
        try {
            const resp = await fetch(`${API_BASE_URL}/OpeningCash/close`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    actualAmount: previewData?.total || 0,
                    totalOrderCount: previewData?.count || 0,
                    closeBy: authService.getCurrentUser()?.username || 'Cashier',
                    notes: cashCloseNote || 'Cash session closed'
                })
            });
            
            if (resp.ok) {
                toast_('Cash session closed successfully');
                setIsOpen(false);
                setCashCloseNote('');
                setCashClosePasscode('');
            } else {
                const err = await resp.json();
                toast_(err.message || 'Failed to close cash session', 'error');
            }
        } catch (e) {
            toast_('Network error while closing session', 'error');
        }
        setBusy(false);
    };

    if (loadingState || !isCashOpen) return null;

    return (
        <>
            <button onClick={checkAndOpen} disabled={busy} style={{ padding: '10px 20px', background: T.red, color: '#fff', border: 'none', borderRadius: 9, cursor: busy ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, transition: 'filter 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
                onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                <Lock size={17} /> Close Register
            </button>

            <CloseCashModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                onSubmit={handleCloseSession}
                darkMode={T === DARK}
                user={authService.getCurrentUser()}
                cashCloseNote={cashCloseNote}
                setCashCloseNote={setCashCloseNote}
                cashClosePasscode={cashClosePasscode}
                setCashClosePasscode={setCashClosePasscode}
                previewData={previewData}
            />
        </>
    );
};

// ── MAIN APP ───────────────────────────────────────────────────────────────────
const SaleTransactionApp = () => {
    const { darkMode } = useOutletContext();
    const [page, setPage] = useState('list');
    const [selId, setSelId] = useState(null);
    const [exchangeRate, setExchangeRate] = useState(4100);
    const T = darkMode ? DARK : LIGHT;

    return (
        <div style={{ minHeight: '100vh', background: T.bg, padding: '14px 18px', transition: 'background 0.25s', fontFamily: 'Outfit, sans-serif' }}>
            <style>{makeCSS(T)}</style>
            {page === 'list' && <TransactionList T={T} onAdd={() => setPage('add')} onEdit={id => { setSelId(id); setPage('edit'); }} onView={id => { setSelId(id); setPage('view'); }} exchangeRate={exchangeRate} setExchangeRate={setExchangeRate} />}
            {page === 'add' && <TransactionPOS T={T} mode="add" onBack={() => setPage('list')} exchangeRate={exchangeRate} />}
            {page === 'edit' && <TransactionPOS T={T} mode="edit" saleId={selId} onBack={() => setPage('list')} exchangeRate={exchangeRate} />}
            {page === 'view' && <TransactionView T={T} saleId={selId} onBack={() => setPage('list')} onEdit={id => { setSelId(id); setPage('edit'); }} exchangeRate={exchangeRate} />}
        </div>
    );
};

// ── TRANSACTION LIST ───────────────────────────────────────────────────────────
const TransactionList = ({ onAdd, onEdit, onView, exchangeRate, setExchangeRate, T }) => {
    const [sales, setSales] = useState([]);
    const [deleted, setDeleted] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [mode, setMode] = useState('active');
    const [toast, setToast] = useState(null);
    const [pg, setPg] = useState(0);
    const PER = 10;

    const toast_ = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };
    const norm = s => ({
        saleID: s.saleID || s.SaleID, invoiceNo: s.invoiceNo || s.InvoiceNo,
        saleDate: s.saleDate || s.SaleDate, paymentMethod: s.paymentMethod || s.PaymentMethod,
        isPay: s.isPay ?? s.IsPay, customers: s.customers || s.Customers, staff: s.staff || s.Staff,
        deletedAt: s.deletedAt || s.DeletedAt, saleType: s.saleType || s.SaleType || 'retail',
        saleDetails: (s.saleDetails || s.SaleDetails || []).map(d => ({
            quantity: parseFloat(d.quantity || d.Quantity) || 0,
            price: parseFloat(d.price || d.Price) || 0,
            discount: parseFloat(d.discount || d.Discount) || 0,
            productName: (d.item || d.Item || d.product || d.Product)?.productName || d.description || d.Description || '',
            unit: (d.item || d.Item || d.product || d.Product)?.unit || '',
            priceMode: d.priceMode || 'retail',
        })),
    });

    const fetchSales = async () => { setLoading(true); try { setSales((await (await fetch(`${API_BASE_URL}/Sale`)).json()).map(norm)); } catch { toast_('Failed to fetch', 'error'); } setLoading(false); };
    const fetchDel = async () => { setLoading(true); try { setDeleted((await (await fetch(`${API_BASE_URL}/Sale/soft-deleted`)).json()).map(norm)); } catch { toast_('Failed', 'error'); } setLoading(false); };
    useEffect(() => { mode === 'deleted' ? fetchDel() : fetchSales(); }, [mode]);

    const del = async id => { if (!confirm('Delete this sale?')) return; try { const r = await fetch(`${API_BASE_URL}/Sale/${id}`, { method: 'DELETE' }); if (r.ok) { toast_('Deleted'); fetchSales(); } else toast_('Failed', 'error'); } catch { toast_('Error', 'error'); } };
    const restore = async id => { try { const r = await fetch(`${API_BASE_URL}/Sale/restore/${id}`, { method: 'PUT' }); if (r.ok) { toast_('Restored'); fetchDel(); fetchSales(); } } catch { toast_('Error', 'error'); } };

    const calcTotal = det => det.reduce((s, d) => s + calcLine(d.quantity, d.price, d.discount).final, 0);
    const cur = mode === 'active' ? sales : deleted;
    const filt = cur.filter(s => s.invoiceNo?.toLowerCase().includes(search.toLowerCase()) || s.customers?.customerName?.toLowerCase().includes(search.toLowerCase()));
    const pages = Math.ceil(filt.length / PER);
    const paged = filt.slice(pg * PER, (pg + 1) * PER);

    const handlePrintFromList = (s) => {
        openInvoicePrint(s, exchangeRate, false);
    };

    return (
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
            {toast && <div className="slide-down" style={{ position: 'fixed', top: 18, right: 18, zIndex: 9999, padding: '12px 20px', borderRadius: 10, background: toast.type === 'error' ? `${T.red}18` : `${T.green}18`, border: `1.5px solid ${toast.type === 'error' ? T.red : T.green}`, color: toast.type === 'error' ? T.red : T.green, fontWeight: 600, fontSize: 14, boxShadow: `0 4px 20px ${T.shadow}` }}>{toast.msg}</div>}

            <div style={{ background: T.surface, borderRadius: 14, padding: '20px 24px', marginBottom: 18, border: `1.5px solid ${T.border}`, boxShadow: `0 2px 14px ${T.shadow}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
                            <ShoppingCart size={22} color={T.accent} />
                            <h2 style={{ fontSize: 21, fontWeight: 800, color: T.text, letterSpacing: '-0.3px' }}>Sales Transactions</h2>
                        </div>
                        <p style={{ color: T.textMuted, fontSize: 13 }}>Manage orders and invoices • Spices POS</p>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 9, padding: '7px 13px' }}>
                            <DollarSign size={13} color={T.textMuted} />
                            <span style={{ fontSize: 12, color: T.textMuted, fontWeight: 600 }}>Rate:</span>
                            <input type="number" value={exchangeRate} onChange={e => setExchangeRate(+e.target.value)} style={{ width: 68, background: 'transparent', border: 'none', color: T.text, fontSize: 13, fontFamily: 'JetBrains Mono', outline: 'none' }} />
                        </div>
                        <button onClick={() => {
                            // Check active session logic could be added here, but it's handled in POS view anyway
                            onAdd();
                        }} style={{ padding: '10px 20px', background: T.accent, color: '#fff', border: 'none', borderRadius: 9, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, transition: 'filter 0.15s' }}
                            onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
                            onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                            <Plus size={17} /> New Sale
                        </button>
                        <CloseSessionButton T={T} toast_={toast_} />
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                        <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: T.textMuted }} />
                        <input type="text" placeholder="Search invoice or customer..." value={search} onChange={e => { setSearch(e.target.value); setPg(0); }}
                            style={{ width: '100%', padding: '9px 12px 9px 33px', background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 9, color: T.text, fontSize: 13, outline: 'none' }} />
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        {['active', 'deleted'].map(m => (
                            <button key={m} onClick={() => { setMode(m); setPg(0); }} style={{ padding: '9px 17px', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: `1.5px solid ${mode === m ? (m === 'deleted' ? T.red : T.accent) : T.border}`, background: mode === m ? (m === 'deleted' ? `${T.red}18` : `${T.accent}18`) : 'transparent', color: mode === m ? (m === 'deleted' ? T.red : T.accent) : T.textMuted, transition: 'all 0.15s' }}>
                                {m === 'active' ? 'Active' : 'Deleted'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ background: T.surface, borderRadius: 14, border: `1.5px solid ${T.border}`, overflow: 'hidden', boxShadow: `0 2px 14px ${T.shadow}` }}>
                {loading
                    ? <div style={{ textAlign: 'center', padding: 60 }}><RefreshCw size={30} color={T.textMuted} className="spin" /></div>
                    : <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: mode === 'active' ? 960 : 380 }}>
                            <thead>
                                <tr style={{ background: T.card, borderBottom: `2px solid ${T.border}` }}>
                                    {['Invoice', 'Date', ...(mode === 'active' ? ['Type', 'Customer', 'Staff', 'Payment', 'Status', 'Items', 'Total USD', 'Total KHR'] : ['Deleted At']), 'Actions'].map(h => (
                                        <th key={h} style={{ padding: '13px 16px', textAlign: h.includes('Total') ? 'right' : 'left', fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paged.map(s => {
                                    const tot = mode === 'active' ? calcTotal(s.saleDetails) : 0;
                                    const isWS = s.saleType === 'wholesale';
                                    return (
                                        <tr key={s.saleID} style={{ borderBottom: `1px solid ${T.borderLight}`, transition: 'background 0.1s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = T.card}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                            <td style={{ padding: '13px 16px', fontWeight: 800, color: T.accent, fontFamily: 'JetBrains Mono', fontSize: 13, whiteSpace: 'nowrap' }}>{s.invoiceNo}</td>
                                            <td style={{ padding: '13px 16px', color: T.textMuted, fontSize: 13, whiteSpace: 'nowrap' }}>{new Date(s.saleDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                            {mode === 'active' && <>
                                                <td style={{ padding: '13px 16px' }}>
                                                    <span style={{ padding: '3px 9px', background: isWS ? `${T.wholesale}20` : `${T.retail}20`, color: isWS ? T.wholesale : T.retail, borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                                                        {isWS ? '📦 Wholesale' : '🏪 Retail'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '13px 16px', fontSize: 13, color: T.text }}>{s.customers?.customerName || '—'}</td>
                                                <td style={{ padding: '13px 16px', color: T.textMuted, fontSize: 13 }}>{s.staff?.staffName || '—'}</td>
                                                <td style={{ padding: '13px 16px' }}><span style={{ padding: '3px 10px', background: `${T.accent}18`, color: T.accent, borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{s.paymentMethod}</span></td>
                                                <td style={{ padding: '13px 16px' }}><span style={{ padding: '3px 10px', background: s.isPay ? `${T.green}18` : `${T.orange}18`, color: s.isPay ? T.green : T.orange, borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{s.isPay ? 'Paid' : 'Pending'}</span></td>
                                                <td style={{ padding: '13px 16px', color: T.textMuted, fontSize: 13 }}>{s.saleDetails.length} items</td>
                                                <td style={{ padding: '13px 16px', textAlign: 'right', fontWeight: 800, color: T.green, fontFamily: 'JetBrains Mono', fontSize: 14 }}>{fmt(tot)}</td>
                                                <td style={{ padding: '13px 16px', textAlign: 'right', fontWeight: 600, color: T.purple, fontFamily: 'JetBrains Mono', fontSize: 13 }}>{(tot * exchangeRate).toFixed(0)}៛</td>
                                            </>}
                                            {mode === 'deleted' && <td style={{ padding: '13px 16px', color: T.red, fontSize: 13 }}>{s.deletedAt ? new Date(s.deletedAt).toLocaleString() : 'N/A'}</td>}
                                            <td style={{ padding: '13px 16px' }}>
                                                <div style={{ display: 'flex', gap: 5 }}>
                                                    {mode === 'active' && <>
                                                        <IconBtn icon={Eye} color={T.accent} bg={`${T.accent}18`} onClick={() => onView(s.saleID)} title="View" />
                                                        <IconBtn icon={Printer} color={T.purple} bg={`${T.purple}18`} onClick={() => handlePrintFromList(s)} title="Print Invoice" />
                                                        <IconBtn icon={Edit2} color={T.green} bg={`${T.green}18`} onClick={() => onEdit(s.saleID)} title="Edit" />
                                                        <IconBtn icon={Trash2} color={T.red} bg={`${T.red}18`} onClick={() => del(s.saleID)} title="Delete" />
                                                    </>}
                                                    {mode === 'deleted' && <button onClick={() => restore(s.saleID)} style={{ padding: '6px 13px', background: T.green, border: 'none', borderRadius: 7, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700 }}><RotateCcw size={12} /> Restore</button>}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {!paged.length && <tr><td colSpan={mode === 'active' ? 11 : 4} style={{ padding: 44, textAlign: 'center', color: T.textMuted, fontSize: 14 }}>No {mode} sales found</td></tr>}
                            </tbody>
                        </table>
                    </div>}
            </div>

            {pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, padding: '11px 16px', background: T.surface, borderRadius: 11, border: `1.5px solid ${T.border}` }}>
                    <span style={{ fontSize: 13, color: T.textMuted }}>{pg * PER + 1}–{Math.min((pg + 1) * PER, filt.length)} of {filt.length}</span>
                    <div style={{ display: 'flex', gap: 5 }}>
                        <PageBtn T={T} disabled={pg === 0} onClick={() => setPg(p => p - 1)}><ChevronLeft size={15} /></PageBtn>
                        {[...Array(pages)].map((_, i) => (i === 0 || i === pages - 1 || Math.abs(i - pg) <= 1) ? <PageBtn T={T} key={i} active={pg === i} onClick={() => setPg(i)}>{i + 1}</PageBtn> : Math.abs(i - pg) === 2 ? <span key={i} style={{ padding: '0 4px', color: T.textFaint, display: 'flex', alignItems: 'center' }}>…</span> : null)}
                        <PageBtn T={T} disabled={pg === pages - 1} onClick={() => setPg(p => p + 1)}><ChevronRight size={15} /></PageBtn>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── TRANSACTION POS ────────────────────────────────────────────────────────────
const TransactionPOS = ({ mode, saleId, onBack, exchangeRate, T }) => {
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [selCust, setSelCust] = useState('');
    const [searchProd, setSearchProd] = useState('');
    const [payMethod, setPayMethod] = useState('Cash');
    const [isPaid, setIsPaid] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [catFilter, setCatFilter] = useState('all');
    const [modal, setModal] = useState(null);
    const [cats, setCats] = useState([]);
    const [priceMode, setPriceMode] = useState('retail'); // 'retail' | 'wholesale'
    const [cashRequired, setCashRequired] = useState(false);
    const [openingNote, setOpeningNote] = useState('');
    const [cashPasscode, setCashPasscode] = useState('');
    const [cashOpening, setCashOpening] = useState(false);

    const toast_ = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

    useEffect(() => {
        fetchCust(); fetchProds();
        if (mode === 'edit' && saleId) fetchSale();
        fetch(`${API_BASE_URL}/OpeningCash/active`)
            .then(response => response.ok ? response.json() : null)
            .then(data => { if (!data?.isOpen) setCashRequired(true); })
            .catch(() => setCashRequired(true));
    }, []);

    const fetchCust = async () => { try { setCustomers(await (await fetch(`${API_BASE_URL}/Customer`)).json()); } catch { } };
    const fetchProds = async () => {
        try {
            const d = await (await fetch(`${API_BASE_URL}/Promotion/all-products-with-promotion-status`)).json();
            // Promotion results are a projection and do not include productUnits.
            // Merge them with the product endpoint so the cashier always receives
            // every configured selling unit.
            const productResponse = await fetch(`${API_BASE_URL}/Product`);
            const unitProducts = productResponse.ok ? await productResponse.json() : [];
            const byId = new Map(unitProducts.map(product => [product.productID, product]));
            const merged = d.map(product => ({ ...byId.get(product.productID), ...product, productUnits: byId.get(product.productID)?.productUnits || [] }));
            setProducts(merged); setCats([...new Set(merged.map(p => p.categoryName).filter(Boolean))]);
        } catch {
            try { setProducts(await (await fetch(`${API_BASE_URL}/Product`)).json()); } catch { }
        }
    };
    const fetchSale = async () => {
        setLoading(true);
        try {
            const d = await (await fetch(`${API_BASE_URL}/Sale/${saleId}`)).json();
            setSelCust((d.customerID || d.CustomerID)?.toString() || '');
            setPayMethod(d.paymentMethod || d.PaymentMethod || 'Cash');
            setIsPaid(d.isPay ?? d.IsPay ?? false);
            if (d.saleType || d.SaleType) setPriceMode(d.saleType || d.SaleType || 'retail');
            setCart((d.saleDetails || d.SaleDetails || []).map(x => ({
                productID: x.productID || x.ProductID,
                productName: (x.item || x.Item || x.product || x.Product)?.productName || x.description || x.Description || 'Unknown',
                quantity: parseFloat(x.quantity || x.Quantity) || 1,
                price: parseFloat(x.price || x.Price) || 0,
                discount: Math.min(parseFloat(x.discount || x.Discount) || 0, 100),
                image: (x.item || x.Item || x.product || x.Product)?.image || '',
                unit: (x.item || x.Item || x.product || x.Product)?.unit || '',
                cartKey: `${x.productID || x.ProductID}-${(x.unit || x.Unit || '')}`,
                isPromotion: (x.discount || x.Discount) > 0,
                priceMode: x.priceMode || 'retail',
            })));
        } catch { toast_('Failed to load sale', 'error'); }
        setLoading(false);
    };

    const getSellingUnits = product => {
        const configured = (product.productUnits || product.ProductUnits || []).filter(unit => unit.isActive !== false);
        if (configured.length) return configured;
        const base = product.stockUnit || product.unit || '';
        const legacy = [{ unitName: base, conversionToBaseUnit: 1, retailPrice: product.retailPrice || product.price || 0, wholesalePrice: product.wholesalePrice || product.price || 0, isDefaultSellingUnit: true }];
        if (product.packageUnit && Number(product.unitsPerPackage) > 0) legacy.push({ unitName: product.packageUnit, conversionToBaseUnit: product.unitsPerPackage, retailPrice: product.wholesalePrice || product.price || 0, wholesalePrice: product.wholesalePrice || product.price || 0 });
        return legacy;
    };

    const addToCart = useCallback((product, currentPriceMode) => {
        setCart(prev => {
            const units = getSellingUnits(product);
            const pm = currentPriceMode || priceMode;
            const selectedUnitConfig = units.find(unit => unit.isDefaultSellingUnit) || units[0];
            const selectedUnit = selectedUnitConfig?.unitName || product.stockUnit || product.unit || '';
            const ex = prev.find(i => i.productID === product.productID && i.unit === selectedUnit);
            let discount = 0, isBXGY = false, buyQty = 0, freeQty = 0;
            if (product.hasPromotion) {
                if (product.discountType === 'percent' && product.discountValue) discount = Math.min(product.discountValue, 100);
                else if (product.discountType === 'fixed' && product.discountValue) discount = Math.min((product.discountValue / (parseFloat(product.price) || 1)) * 100, 100);
                else if (product.discountType === 'buy_x_get_y') { isBXGY = true; buyQty = product.buyQty || 0; freeQty = product.freeQty || 0; }
            }
            // Pick price based on mode
            const selectedPrice = pm === 'wholesale'
                ? (parseFloat(selectedUnitConfig?.wholesalePrice) || parseFloat(product.wholesalePrice) || parseFloat(product.price) || 0)
                : (parseFloat(selectedUnitConfig?.retailPrice) || parseFloat(product.retailPrice) || parseFloat(product.price) || 0);

            if (ex) {
                return prev.map(item => {
                    if (item.productID !== product.productID) return item;
                    const nq = item.quantity + 1;
                    return { ...item, quantity: nq, calculatedFreeQty: item.isBuyXGetY ? Math.floor(nq / (item.buyQty || 1)) * (item.freeQty || 0) : 0 };
                });
            }
            return [...prev, {
                productID: product.productID, productName: product.productName, quantity: 1,
                price: selectedPrice, discount, image: product.image || '',
                unit: selectedUnit, isPromotion: product.hasPromotion || false,
                cartKey: `${product.productID}-${selectedUnit}`, availableUnits: units,
                promotionName: product.promotionName || '', isBuyXGetY: isBXGY, buyQty, freeQty,
                calculatedFreeQty: isBXGY ? Math.floor(1 / (buyQty || 1)) * freeQty : 0,
                priceMode: pm,
            }];
        });
    }, [priceMode]);

    const updateQty = useCallback((id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.cartKey !== id) return item;
            const nq = Math.max(1, item.quantity + delta);
            return { ...item, quantity: nq, calculatedFreeQty: item.isBuyXGetY ? Math.floor(nq / (item.buyQty || 1)) * (item.freeQty || 0) : 0 };
        }));
    }, []);

    const removeFromCart = useCallback(id => setCart(prev => prev.filter(i => i.cartKey !== id)), []);
    const updateSellingUnit = useCallback((cartKey, unitName) => setCart(prev => prev.map(item => {
        if (item.cartKey !== cartKey) return item;
        const unit = item.availableUnits.find(candidate => candidate.unitName === unitName);
        if (!unit) return item;
        return { ...item, unit: unitName, cartKey: `${item.productID}-${unitName}`, price: parseFloat(item.priceMode === 'wholesale' ? unit.wholesalePrice : unit.retailPrice) || 0 };
    })), []);

    const cartTotal = useMemo(() => cart.reduce((s, i) => s + calcLine(i.quantity, i.price, i.isBuyXGetY ? 0 : i.discount).final, 0), [cart]);
    const savings = useMemo(() => cart.reduce((s, i) => s + (i.isBuyXGetY ? (i.calculatedFreeQty || 0) * i.price : calcLine(i.quantity, i.price, i.discount).discountAmt), 0), [cart]);
    const filtProds = useMemo(() => products.filter(p => p.productName?.toLowerCase().includes(searchProd.toLowerCase()) && (catFilter === 'all' || p.categoryName === catFilter)), [products, searchProd, catFilter]);

    const handleSave = async () => {
        if (!selCust) { toast_('Select customer', 'error'); return; }
        if (!cart.length) { toast_('Add at least one product', 'error'); return; }
        try {
            const activeResponse = await fetch(`${API_BASE_URL}/OpeningCash/active`);
            const activeData = activeResponse.ok ? await activeResponse.json() : null;
            if (!activeData?.isOpen) {
                setCashRequired(true);
                return;
            }
        } catch {
            toast_('Unable to verify the cash drawer', 'error');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                CustomerID: +selCust, StaffID: authService.getCurrentUser()?.userID ? +authService.getCurrentUser()?.userID : null, PaymentMethod: payMethod,
                IsPay: isPaid, PaymentDate: new Date().toISOString().split('T')[0], Note: '',
                SaleType: priceMode,
                Details: cart.map(i => ({
                    ProductID: i.productID, Quantity: i.quantity, Unit: i.unit || '', Price: i.price,
                    Discount: i.isBuyXGetY ? 0 : Math.min(i.discount, 100),
                    Description: i.productName, IsPromotion: i.isPromotion || false,
                    PriceMode: i.priceMode || priceMode,
                }))
            };
            const r = await fetch(
                mode === 'add' ? `${API_BASE_URL}/Sale` : `${API_BASE_URL}/Sale/${saleId}`,
                { method: mode === 'add' ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
            );
            const res = await r.json();
            if (r.ok) {
                toast_(res.message || (mode === 'add' ? 'Sale created! Use Print Invoice from the list.' : 'Sale updated!'));
                // ── NO auto print: user selects from list to print ──
                setTimeout(onBack, 1500);
            } else toast_(res.message || 'Failed', 'error');
        } catch { toast_('Network error', 'error'); }
        setSaving(false);
    };

    const openCashAndContinue = async () => {
        if (!openingNote.trim()) { toast_('Please write an opening note', 'error'); return; }
        if (!/^\d{6}$/.test(cashPasscode)) { toast_('Enter a 6-digit passcode', 'error'); return; }
        setCashOpening(true);
        try {
            const response = await fetch(`${API_BASE_URL}/OpeningCash/open`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ EmployeeID: authService.getCurrentUser()?.userID ?? null, OpenCashBy: authService.getCurrentUser()?.username || 'Cashier', Notes: openingNote })
            });
            const result = await response.json();
            if (!response.ok) { toast_(result.message || 'Unable to open cash drawer', 'error'); return; }
            setCashRequired(false);
            setOpeningNote('');
            setCashPasscode('');
            await handleSave();
        } catch { toast_('Network error while opening cash drawer', 'error'); }
        finally { setCashOpening(false); }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><RefreshCw size={34} color={T.textMuted} className="spin" /></div>;

    return (
        <div style={{ maxWidth: 1500, margin: '0 auto' }}>
            {toast && <div className="slide-down" style={{ position: 'fixed', top: 18, right: 18, zIndex: 9999, padding: '12px 20px', borderRadius: 10, background: toast.type === 'error' ? `${T.red}18` : `${T.green}18`, border: `1.5px solid ${toast.type === 'error' ? T.red : T.green}`, color: toast.type === 'error' ? T.red : T.green, fontWeight: 600, fontSize: 14 }}>{toast.msg}</div>}

            <OpenCashModal
                isOpen={cashRequired}
                onClose={() => {
                    setCashRequired(false);
                    onBack();
                }}
                onSubmit={openCashAndContinue}
                darkMode={T === DARK}
                user={authService.getCurrentUser()}
                openingCashNote={openingNote}
                setOpeningCashNote={setOpeningNote}
                cashOpenPasscode={cashPasscode}
                setCashOpenPasscode={setCashPasscode}
            />

            {modal && (
                <ManageModal T={T} type={modal.type} item={modal.item}
                    onClose={() => setModal(null)}
                    onSaved={(data, isEdit) => {
                        if (modal.type === 'customer') {
                            if (isEdit) setCustomers(prev => prev.map(c => c.customerID === data.customerID ? data : c));
                            else { setCustomers(prev => [...prev, data]); if (data.customerID) setSelCust(String(data.customerID)); }
                        }
                        toast_(`${modal.type === 'customer' ? 'Customer' : 'Staff'} ${isEdit ? 'updated' : 'added'}!`);
                    }}
                    onDeleted={id => {
                        if (modal.type === 'customer') { setCustomers(prev => prev.filter(c => c.customerID !== id)); if (selCust === String(id)) setSelCust(''); }
                        toast_(`${modal.type === 'customer' ? 'Customer' : 'Staff'} deleted`);
                    }}
                />
            )}

            <div style={{
                display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
                background: `linear-gradient(135deg, ${T.surface}, ${T.card})`,
                borderRadius: 18, padding: '16px 20px',
                border: `1px solid ${T.border}`,
                boxShadow: `0 20px 45px ${T.shadow}`
            }}>
                <button onClick={onBack} style={{
                    padding: 10, background: T.card, border: `1px solid ${T.border}`,
                    borderRadius: 12, cursor: 'pointer', color: T.text, display: 'flex',
                    boxShadow: `0 10px 18px ${T.shadow}`
                }}><ArrowLeft size={17} /></button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${T.accent}, ${T.purple})`, boxShadow: `0 12px 24px ${T.accent}44` }}>
                        <ShoppingCart size={18} color="#fff" />
                    </div>
                    <div>
                        <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: T.textMuted, fontWeight: 700 }}>POS</div>
                        <h3 style={{ fontWeight: 800, fontSize: 20, color: T.text, margin: 0 }}>{mode === 'add' ? 'New Sale • Spices POS' : 'Edit Sale'}</h3>
                    </div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: `${T.card}CC`, border: `1px solid ${T.border}`, borderRadius: 12 }}>
                    <Scale size={15} color={priceMode === 'wholesale' ? T.wholesale : T.retail} />
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: priceMode === 'wholesale' ? T.wholesale : T.retail }}>
                        {priceMode === 'wholesale' ? '📦 Wholesale Mode' : '🏪 Retail Mode'}
                    </span>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(340px, 420px)', gap: 16, alignItems: 'start' }}>
                <div style={{ background: `linear-gradient(180deg, ${T.surface}, ${T.surface})`, borderRadius: 20, padding: 18, border: `1px solid ${T.border}`, boxShadow: `0 20px 45px ${T.shadow}` }}>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative', flex: 1, minWidth: 210 }}>
                            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: T.textMuted }} />
                            <input type="text" placeholder="Search spices..." value={searchProd} onChange={e => setSearchProd(e.target.value)}
                                style={{ width: '100%', padding: '11px 14px 11px 36px', background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, color: T.text, fontSize: 13, outline: 'none', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.04)` }} />
                        </div>
                        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ padding: '11px 14px', background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, color: T.text, fontSize: 13, outline: 'none', cursor: 'pointer', minWidth: 170 }}>
                            <option value="all">All Categories</option>
                            {cats.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12, maxHeight: '68vh', overflowY: 'auto', paddingRight: 2 }}>
                        {filtProds.map(p => <ProductCard key={p.productID} T={T} product={p} onAdd={addToCart} priceMode={priceMode} />)}
                        {!filtProds.length && <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: T.textMuted, background: T.card, border: `1px solid ${T.border}`, borderRadius: 16 }}>No products found</div>}
                    </div>
                </div>

                <div style={{ background: `linear-gradient(180deg, ${T.surface}, ${T.surface})`, borderRadius: 20, padding: 18, border: `1px solid ${T.border}`, boxShadow: `0 20px 45px ${T.shadow}`, display: 'flex', flexDirection: 'column', position: 'sticky', top: 20 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: T.text, marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>Order Details</span>
                        {cart.length > 0 && <span style={{ fontSize: 11, color: T.textMuted, background: T.card, border: `1px solid ${T.border}`, borderRadius: 9, padding: '4px 8px' }}>{cart.length} items</span>}
                    </div>

                    <PriceModeToggle mode={priceMode} onChange={pm => { setPriceMode(pm); setCart([]); }} T={T} />
                    {cart.length > 0 && <div style={{ fontSize: 11, color: T.orange, marginBottom: 12, textAlign: 'center', padding: '7px 10px', background: `${T.orange}14`, border: `1px solid ${T.orange}44`, borderRadius: 10 }}>⚠️ Changing mode clears cart</div>}

                    <SearchableSelect T={T} label="Customer" icon={User} items={customers} value={selCust} onChange={setSelCust}
                        onManage={(action, item) => setModal({ type: 'customer', action, item })}
                        displayKey="customerName" valueKey="customerID" placeholder="Select customer..." color={T.accent} />

                    <div style={{ marginBottom: 11 }}>
                        <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Payment Method</div>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                            {['Cash', 'ABA', 'ACLEDA', 'KHQR', 'Card'].map(m => {
                                const val = m === 'Card' ? 'Credit Card' : m;
                                return <button key={m} onClick={() => setPayMethod(val)} style={{ padding: '7px 10px', borderRadius: 9, fontSize: 12, fontWeight: 700, cursor: 'pointer', border: `1px solid ${payMethod === val ? T.green : T.border}`, background: payMethod === val ? `${T.green}18` : T.card, color: payMethod === val ? T.green : T.textMuted, transition: 'all 0.13s' }}>{m}</button>;
                            })}
                        </div>
                    </div>

                    <div style={{ marginBottom: 13, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: `${T.card}CC`, border: `1px solid ${T.border}`, borderRadius: 12 }}>
                        <button onClick={() => setIsPaid(p => !p)} style={{ width: 44, height: 25, borderRadius: 999, border: 'none', cursor: 'pointer', background: isPaid ? T.green : T.border, position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                            <div style={{ width: 18, height: 18, borderRadius: 999, background: '#fff', position: 'absolute', top: 3.5, left: isPaid ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }} />
                        </button>
                        <span style={{ fontSize: 13, color: isPaid ? T.green : T.textMuted, fontWeight: 700 }}>{isPaid ? '✓ Paid' : 'Mark as Paid'}</span>
                    </div>

                    {savings > 0.005 && (
                        <div style={{ marginBottom: 11, padding: '8px 12px', background: `${T.green}15`, border: `1px solid ${T.green}33`, borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Tag size={13} color={T.green} /><span style={{ fontSize: 12, color: T.green, fontWeight: 700 }}>Total Savings</span></div>
                            <span style={{ fontFamily: 'JetBrains Mono', fontWeight: 800, color: T.green, fontSize: 14 }}>-{fmt(savings)}</span>
                        </div>
                    )}

                    <div style={{ overflowY: 'auto', maxHeight: '34vh', minHeight: 110, marginBottom: 12 }}>
                        {!cart.length
                            ? <div style={{ textAlign: 'center', padding: '28px 16px', color: T.textFaint, background: T.card, border: `1px solid ${T.border}`, borderRadius: 14 }}><ShoppingCart size={34} style={{ opacity: 0.25, marginBottom: 8 }} /><div style={{ fontSize: 13 }}>Cart is empty</div></div>
                            : cart.map(item => <CartItem T={T} key={item.cartKey} item={{ ...item, freeQty: item.calculatedFreeQty || 0 }} onQty={updateQty} onRemove={removeFromCart} onUnitChange={updateSellingUnit} />)}
                    </div>

                    <div style={{ borderTop: `2px solid ${T.border}`, paddingTop: 13, marginBottom: 13 }}>
                        {savings > 0.005 && <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span style={{ fontSize: 13, color: T.textMuted }}>Subtotal</span>
                                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: T.text }}>{fmt(cartTotal + savings)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                <span style={{ fontSize: 13, color: T.green }}>Discount</span>
                                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: T.green }}>-{fmt(savings)}</span>
                            </div>
                        </>}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 0, padding: '12px 14px', background: `linear-gradient(135deg, ${T.card}, ${T.surface})`, borderRadius: 12, border: `1px solid ${T.border}` }}>
                            <span style={{ fontWeight: 800, fontSize: 15, color: T.text }}>Total</span>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 24, color: T.green }}>{fmt(cartTotal)}</div>
                                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: T.purple }}>{(cartTotal * exchangeRate).toFixed(0)}៛</div>
                            </div>
                        </div>
                    </div>

                    <button onClick={handleSave} disabled={saving || !cart.length}
                        style={{ width: '100%', padding: 15, background: saving || !cart.length ? T.borderLight : 'linear-gradient(135deg, #22c55e, #16a34a)', border: 'none', borderRadius: 12, color: saving || !cart.length ? T.textFaint : '#fff', fontWeight: 800, fontSize: 15, cursor: saving || !cart.length ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'filter 0.15s', boxShadow: saving || !cart.length ? 'none' : '0 16px 24px rgba(34,197,94,0.28)' }}
                        onMouseEnter={e => { if (!saving && cart.length) e.currentTarget.style.filter = 'brightness(1.08)'; }}
                        onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                        {saving ? <><RefreshCw size={17} className="spin" /> Saving...</> : <><Check size={17} /> {mode === 'add' ? 'Complete Sale' : 'Update Sale'}</>}
                    </button>
                    <div style={{ marginTop: 8, fontSize: 11, color: T.textMuted, textAlign: 'center' }}>
                        🖨️ To print invoice, go back to the list and click <strong>Print</strong>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ── TRANSACTION VIEW (Invoice) ─────────────────────────────────────────────────
const TransactionView = ({ saleId, onBack, onEdit, exchangeRate, T }) => {
    const [sale, setSale] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => { if (saleId) load(); }, [saleId]);

    const load = async () => {
        setLoading(true);
        try {
            const d = await (await fetch(`${API_BASE_URL}/Sale/${saleId}`)).json();
            setSale({
                saleID: d.saleID || d.SaleID,
                invoiceNo: d.invoiceNo || d.InvoiceNo,
                saleDate: d.saleDate || d.SaleDate,
                paymentMethod: d.paymentMethod || d.PaymentMethod,
                isPay: d.isPay ?? d.IsPay,
                saleType: d.saleType || d.SaleType || 'retail',
                customers: d.customers || d.Customers,
                staff: d.staff || d.Staff,
                saleDetails: (d.saleDetails || d.SaleDetails || []).map(x => ({
                    quantity: parseFloat(x.quantity || x.Quantity) || 0,
                    price: parseFloat(x.price || x.Price) || 0,
                    discount: Math.min(parseFloat(x.discount || x.Discount) || 0, 100),
                    description: x.description || x.Description || '',
                    item: x.item || x.Item || x.product || x.Product,
                    productName: (x.item || x.Item || x.product || x.Product)?.productName || x.description || x.Description || 'Unknown',
                    unit: (x.item || x.Item || x.product || x.Product)?.unit || '',
                    priceMode: x.priceMode || 'retail',
                })),
            });
        } catch { }
        setLoading(false);
    };

    if (loading || !sale) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <RefreshCw size={34} color={T.textMuted} className="spin" />
        </div>
    );

    const subtotalRaw = sale.saleDetails.reduce((s, d) => s + calcLine(d.quantity, d.price, 0).final, 0);
    const totalDiscount = sale.saleDetails.reduce((s, d) => s + calcLine(d.quantity, d.price, d.discount).discountAmt, 0);
    const total = subtotalRaw - totalDiscount;
    const isWS = sale.saleType === 'wholesale';

    return (
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            {/* Top action bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, background: T.surface, borderRadius: 11, padding: '13px 20px', border: `1.5px solid ${T.border}`, boxShadow: `0 2px 10px ${T.shadow}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <button onClick={onBack} style={{ padding: 7, background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8, cursor: 'pointer', color: T.text, display: 'flex' }}>
                        <ArrowLeft size={17} />
                    </button>
                    <span style={{ fontWeight: 700, fontSize: 16, color: T.text }}>Invoice:</span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 17, fontWeight: 800, color: T.accent }}>{sale.invoiceNo}</span>
                    <span style={{ padding: '3px 10px', borderRadius: 7, fontSize: 12, fontWeight: 700, background: isWS ? `${T.wholesale}20` : `${T.retail}20`, color: isWS ? T.wholesale : T.retail }}>
                        {isWS ? '📦 Wholesale' : '🏪 Retail'}
                    </span>
                </div>
                <div style={{ display: 'flex', gap: 9 }}>
                    <button onClick={() => openInvoicePrint(sale, exchangeRate, false)} style={{ padding: '9px 18px', background: T.accent, border: 'none', borderRadius: 9, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14, transition: 'filter 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
                        onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                        <Printer size={16} /> Print Invoice
                    </button>
                    <button onClick={() => onEdit(saleId)} style={{ padding: '9px 18px', background: T.green, border: 'none', borderRadius: 9, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14, transition: 'filter 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
                        onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                        <Edit2 size={14} /> Edit Sale
                    </button>
                </div>
            </div>

            {/* Info Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                {[
                    { title: 'Transaction Info', icon: Calendar, rows: [['Invoice No', sale.invoiceNo], ['Date', new Date(sale.saleDate).toLocaleString()], ['Sale Type', isWS ? '📦 Wholesale' : '🏪 Retail'], ['Customer', sale.customers?.customerName || 'N/A'], ['Staff', sale.staff?.staffName || 'N/A']] },
                    { title: 'Payment Info', icon: CreditCard, rows: [['Method', sale.paymentMethod], ['Status', sale.isPay ? '✓ Paid' : '⏳ Pending'], ['Total USD', fmt(total)], ['Total KHR', `${(total * exchangeRate).toFixed(0)}៛`]] },
                ].map(({ title, icon: Icon, rows }) => (
                    <div key={title} style={{ background: T.surface, borderRadius: 13, padding: 20, border: `1.5px solid ${T.border}`, boxShadow: `0 2px 10px ${T.shadow}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 15 }}>
                            <Icon size={15} color={T.accent} />
                            <span style={{ fontWeight: 700, color: T.text, fontSize: 14 }}>{title}</span>
                        </div>
                        {rows.map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${T.borderLight}` }}>
                                <span style={{ color: T.textMuted, fontSize: 13 }}>{k}</span>
                                <span style={{ color: k === 'Total USD' ? T.green : k === 'Total KHR' ? T.purple : T.text, fontSize: 13, fontWeight: k.includes('Total') ? 800 : 500, fontFamily: k.includes('Total') ? 'JetBrains Mono' : 'Outfit' }}>{v}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {/* Items Table */}
            <div style={{ background: T.surface, borderRadius: 13, padding: 20, border: `1.5px solid ${T.border}`, boxShadow: `0 2px 10px ${T.shadow}` }}>
                <div style={{ fontWeight: 700, color: T.text, fontSize: 15, marginBottom: 15 }}>Items Purchased</div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                        <thead>
                            <tr style={{ background: T.card, borderBottom: `2px solid ${T.border}` }}>
                                {['Product', 'Unit', 'Type', 'Qty', 'Unit Price', 'Discount', 'Subtotal', 'Total'].map(h => (
                                    <th key={h} style={{ padding: '11px 14px', textAlign: h === 'Product' ? 'left' : 'right', fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {sale.saleDetails.map((d, i) => {
                                const { subtotal, final } = calcLine(d.quantity, d.price, d.discount);
                                const rowIsWS = d.priceMode === 'wholesale';
                                return (
                                    <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}`, transition: 'background 0.1s' }}
                                        onMouseEnter={e => e.currentTarget.style.background = T.card}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={{ padding: '12px 14px', color: T.text, fontSize: 13, fontWeight: 500 }}>{d.productName}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right', color: T.textMuted, fontSize: 12 }}>{d.unit || '—'}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                            <span style={{ padding: '2px 7px', borderRadius: 5, fontSize: 10, fontWeight: 700, background: rowIsWS ? `${T.wholesale}20` : `${T.retail}20`, color: rowIsWS ? T.wholesale : T.retail }}>
                                                {rowIsWS ? 'WS' : 'RT'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right', color: T.textMuted, fontFamily: 'JetBrains Mono', fontSize: 13 }}>{d.quantity}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right', fontFamily: 'JetBrains Mono', fontSize: 13, color: T.text }}>{fmt(d.price)}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                            {d.discount > 0 ? <span style={{ padding: '3px 9px', background: `${T.orange}18`, color: T.orange, borderRadius: 6, fontSize: 11, fontWeight: 700 }}>-{Math.round(d.discount)}%</span> : <span style={{ color: T.textFaint }}>—</span>}
                                        </td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right', fontFamily: 'JetBrains Mono', fontSize: 13, color: T.textMuted }}>{fmt(subtotal)}</td>
                                        <td style={{ padding: '12px 14px', textAlign: 'right', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 14, color: T.green }}>{fmt(final)}</td>
                                    </tr>
                                );
                            })}
                            <tr style={{ background: T.card }}>
                                <td colSpan={7} style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 800, color: T.text, fontSize: 14 }}>Grand Total</td>
                                <td style={{ padding: '14px 16px', textAlign: 'right', fontFamily: 'JetBrains Mono', fontWeight: 800, fontSize: 20, color: T.green }}>{fmt(total)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SaleTransactionApp;
