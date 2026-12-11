import { useEffect, useRef, useState, type FormEvent } from 'react';
import { GIFT_PACKAGES, giftMoney, MAX_GIFT_QUANTITY, type GiftCartItem, type GiftPackageId, type GiftQuote } from '../lib/giftPackages';
import './GiftOrderDialog.css';

import { readCart, saveCart, GIFT_CART_EVENT, collectionFor, type GiftCollection } from '../lib/giftCart';
export { readCart, addGiftToCart, GIFT_CART_EVENT } from '../lib/giftCart';

function EnvelopeLogoNotice() {
  return <div className="gift-order-note gift-logo-notice">
    <strong>Байгууллагын лого байршуулах тухай:</strong>
    <ul>
      <li>10 болон түүнээс дээш багц захиалгад дугтуйн дардас болон бэлгийн уутны шошгыг танай байгууллагын логогоор тусгайлан загварчлах боломжтой.</li>
      <li>1–9 багцын захиалгад Fine Gold Nation брэндийн лого бүхий дардас, шошго ашиглана.</li>
    </ul>
    <p>Баярлалаа! ✨</p>
  </div>;
}

const priceText = (price: number | null) => price === null ? 'Өдрийн ханшаар' : giftMoney(price);
function CartQuantity({ value, max, label, disabled, onChange }: { value: number; max: number; label: string; disabled: boolean; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  return <input aria-label={label} type="number" inputMode="numeric" min={1} max={max} step={1} value={draft} disabled={disabled}
    onFocus={e => e.currentTarget.select()} onBlur={() => setDraft(String(value))}
    onChange={e => { setDraft(e.target.value); const n = Number(e.target.value); if (Number.isInteger(n) && n >= 1 && n <= max) onChange(n); }} />;
}
export function GiftOrderDialog({ open, onClose, startInCart = false, collection = 'executive', initialPackageId, holidayPriceEstimate }: { initialPackageId?: GiftPackageId; open: boolean; onClose: () => void; startInCart?: boolean; collection?: GiftCollection; holidayPriceEstimate?: number }) {
  const packages = GIFT_PACKAGES.filter(p => collectionFor(p.id) === collection);
  const dialog = useRef<HTMLDialogElement>(null);
  const inFlight = useRef(false);
  const [items, setItems] = useState<GiftCartItem[]>(() => readCart(collection));
  const [selected, setSelected] = useState<GiftPackageId>(packages[0].id);
  const [quantity, setQuantity] = useState('1');
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState<GiftQuote | null>(null);
  const [status, setStatus] = useState<'idle' | 'quoting' | 'sending' | 'success'>('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [step, setStep] = useState<'select' | 'cart'>('select');
  const busy = status === 'sending' || status === 'quoting';
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.quantity * (GIFT_PACKAGES.find(p => p.id === item.packageId)!.price ?? 0), 0);
  const pendingPrice = items.some(item => GIFT_PACKAGES.find(p => p.id === item.packageId)!.price === null);
  // This is today's displayed estimate, never a client-supplied order price.
  const estimate = collection === 'holiday' ? holidayPriceEstimate : undefined;
  const active = GIFT_PACKAGES.find(p => p.id === selected)!;
  useEffect(() => { const refresh = () => { setItems(readCart(collection)); setQuote(null); }; window.addEventListener(GIFT_CART_EVENT, refresh); return () => window.removeEventListener(GIFT_CART_EVENT, refresh); }, [collection]);
  useEffect(() => {
    if (open && !dialog.current?.open) { if (initialPackageId && packages.some(p => p.id === initialPackageId)) setSelected(initialPackageId); setItems(readCart(collection)); setQuote(null); setStatus('idle'); setError(''); setStep(startInCart ? 'cart' : 'select'); dialog.current?.showModal(); }
    if (!open) dialog.current?.close();
    if (!open) return;
    const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open, startInCart, collection, initialPackageId]);
  function updateCart(next: GiftCartItem[]) {
    setItems(next); saveCart(collection, next); setQuote(null); setError('');
    setNotice(quote?.coupon ? 'Сагс өөрчлөгдлөө. Купоноо дахин шалгана уу.' : '');
  }
  function add() {
    const value = Number(quantity);
    if (!Number.isInteger(value) || value < 1 || count + value > MAX_GIFT_QUANTITY) { setError('Тоо хэмжээг 1–100,000 хооронд оруулна уу.'); return; }
    const found = items.find(item => item.packageId === selected);
    updateCart(found ? items.map(item => item.packageId === selected ? { ...item, quantity: item.quantity + value } : item) : [...items, { packageId: selected, quantity: value }]);
    setNotice(`${active.name} · ${value}ш сагсанд нэмэгдлээ.`); setStep('cart');
  }
  async function request(action: 'quote' | 'submit', phone?: string) {
    if (inFlight.current) return;
    inFlight.current = true; setStatus(action === 'quote' ? 'quoting' : 'sending'); setError(''); setNotice('');
    const controller = new AbortController(); const timer = window.setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch('/api/gift-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ action, phone, items, coupon: pendingPrice ? '' : coupon.trim() }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true) throw new Error(response.status < 500 && result.error ? result.error : 'Илгээсэн эсэхийг баталгаажуулж чадсангүй. info@finegold.mn хаягаар холбогдоно уу.');
      setQuote(result.quote);
      if (action === 'submit') { updateCart([]); setQuote(result.quote); setStatus('success'); setCoupon(''); }
      else { setStatus('idle'); setNotice(result.quote.coupon ? 'Купон амжилттай идэвхижлээ.' : 'Үнийн дүн шинэчлэгдлээ.'); }
    } catch (e) { setStatus('idle'); setError(e instanceof Error && e.name === 'Error' ? e.message : 'Холболтын хугацаа дууслаа. Илгээсэн эсэхийг info@finegold.mn хаягаар лавлана уу.'); }
    finally { window.clearTimeout(timer); inFlight.current = false; }
  }
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); if (e.currentTarget.reportValidity()) void request('submit', String(new FormData(e.currentTarget).get('phone'))); }
  function close() { if (!busy) dialog.current?.close(); }
  return <dialog ref={dialog} className="gift-order-dialog gift-shop" aria-labelledby="gift-order-title"
    onCancel={e => { if (busy) e.preventDefault(); }} onClose={onClose}
    onClick={e => { if (e.target === dialog.current) close(); }}>
    <button className="gift-order-close" type="button" aria-label="Хаах" disabled={busy} onClick={close}>×</button>
    <p className="gift-order-eyebrow">FGN · {collection === 'holiday' ? 'HOLIDAY' : 'EXECUTIVE'}</p>
    <h2 id="gift-order-title">{status === 'success' ? 'Баярлалаа.' : step === 'cart' ? 'Миний сагс' : 'Бэлгээ сонгоорой'}</h2>
    {status === 'success' ? <div role="status" className="gift-order-success">
      <span className="gift-success-mark" aria-hidden="true">✓</span>
      <p>Таны урьдчилсан захиалгын хүсэлтийг хүлээн авлаа. Манай менежерүүд ажлын 2 хоногийн дотор тантай холбогдох болно.</p>
      <p className="gift-success-total">{quote?.quantity} ширхэг · {quote?.pendingPrice ? 'Үнийг худалдан авах өдөр баталгаажуулна' : giftMoney(quote?.total || 0)}</p>
      <button type="button" className="gift-order-submit" onClick={close}>Хаах</button>
    </div> : <>
      <div className="gift-shop-tabs" aria-label="Захиалгын алхам">
        <button type="button" aria-pressed={step === 'select'} onClick={() => setStep('select')} disabled={busy}>01 · Багц сонгох</button>
        <button type="button" aria-pressed={step === 'cart'} onClick={() => setStep('cart')} disabled={busy}>02 · Миний сагс <span>{count}</span></button>
      </div>
      {step === 'select' ? <section aria-label="Багцын сонголтууд">
        <fieldset className="gift-package-list" disabled={busy}><legend className="gift-sr-only">Багц сонгох</legend>
          {packages.map(p => <label key={p.id} className={`gift-package ${selected === p.id ? 'is-selected' : ''}`}>
            <input type="radio" name="gift-package" value={p.id} checked={selected === p.id} onChange={() => { setSelected(p.id); setQuantity('1'); setError(''); }} />
            <span className="gift-package-number">{'slug' in p ? <img src={`/holiday-preview/${p.slug}-render.png`} alt="" width="48" height="60" /> : p.number}</span><span className="gift-package-copy"><strong>{p.name}</strong><small>{p.detail}</small></span>
            <span className="gift-package-price">{priceText(p.price ?? estimate ?? null)}<small>/ багц</small></span>
          </label>)}
        </fieldset>
        {collection === 'holiday' ? <p className="gift-order-note">Эцсийн үнийг худалдан авах өдрийн ханш болон Premium дүнгээр баталгаажуулна.</p> : <EnvelopeLogoNotice />}
        <div className="gift-add-row"><label htmlFor="gift-add-quantity">Тоо хэмжээ<input id="gift-add-quantity" type="number" min={1} max={MAX_GIFT_QUANTITY} step={1} inputMode="numeric" value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
          <button type="button" className="gift-order-submit" onClick={add}>Сагсанд нэмэх <span>→</span></button></div>
      </section> : <section aria-label="Миний сагс">
        {!items.length ? <div className="gift-empty"><p>Таны сагс хоосон байна.</p><button className="gift-order-submit" type="button" onClick={() => setStep('select')}>Багц сонгох</button></div> : <>
          <div className="gift-cart-items">{items.map(item => { const p = GIFT_PACKAGES.find(p => p.id === item.packageId)!; return <div key={p.id} className="gift-cart-item">
            <div>{'slug' in p && <img className="gift-cart-thumb" src={`/holiday-preview/${p.slug}-render.png`} alt="" width="40" height="50" />}<strong>{p.name}</strong><small>{p.price === null ? '0.5 г · 999.9' : `${giftMoney(p.price)} / багц`}</small><button className="gift-text-button" type="button" disabled={busy} onClick={() => updateCart(items.filter(i => i.packageId !== p.id))}>Хасах</button></div>
            <div className="gift-cart-right"><div className="gift-stepper"><button type="button" aria-label={`${p.name}: тоог багасгах`} disabled={busy || item.quantity <= 1} onClick={() => updateCart(items.map(i => i.packageId === p.id ? { ...i, quantity: i.quantity - 1 } : i))}>−</button>
              <CartQuantity label={`${p.name}: тоо хэмжээ`} value={item.quantity} max={MAX_GIFT_QUANTITY - count + item.quantity} disabled={busy} onChange={n => updateCart(items.map(i => i.packageId === p.id ? { ...i, quantity: n } : i))} />
              <button type="button" aria-label={`${p.name}: тоог нэмэх`} disabled={busy || count >= MAX_GIFT_QUANTITY} onClick={() => updateCart(items.map(i => i.packageId === p.id ? { ...i, quantity: i.quantity + 1 } : i))}>+</button></div>{(p.price !== null || estimate !== undefined) && <strong>{giftMoney((p.price ?? estimate ?? 0) * item.quantity)}</strong>}</div>
          </div>; })}</div>
          <button type="button" className="gift-text-button gift-add-more" disabled={busy} onClick={() => setStep('select')}>+ Өөр багц нэмэх</button>
          <form onSubmit={submit}>
            {!pendingPrice && <><label htmlFor="gift-coupon">Купон код <span className="gift-optional">· Заавал биш</span></label>
            <div className="gift-coupon-row"><input id="gift-coupon" autoComplete="off" maxLength={40} value={coupon} placeholder="Кодоо оруулах" disabled={busy} onChange={e => { setCoupon(e.target.value); setQuote(null); setNotice(''); setError(''); }} />
              <button className="gift-secondary-button" type="button" disabled={busy || !coupon.trim()} onClick={() => void request('quote')}>{status === 'quoting' ? 'Шалгаж байна…' : 'Шалгах'}</button></div></>}
            <dl className="gift-totals">{(!pendingPrice || subtotal > 0) && <div><dt>Нийт {count} ширхэг</dt><dd>{pendingPrice ? (subtotal ? `${giftMoney(subtotal)} + Holiday карт` : 'Худалдан авах өдрийн ханшаар') : giftMoney(subtotal)}</dd></div>}{!!quote?.discount && <div className="gift-discount"><dt>Хөнгөлөлт · {quote.coupon}</dt><dd>−{giftMoney(quote.discount)}</dd></div>}<div className="gift-grand-total"><dt>{pendingPrice ? `Нийт ${count} ширхэг` : 'Нийт дүн'}</dt><dd>{pendingPrice ? (estimate === undefined ? 'Үнэ баталгаажуулна' : giftMoney(estimate * count)) : giftMoney(quote?.total ?? subtotal)}</dd></div></dl>
            {collection === 'executive' && <EnvelopeLogoNotice />}
            {pendingPrice && <p className="gift-order-note">{estimate !== undefined ? 'Дээрх дүн нь одоогийн ханшаар тооцсон дүн. ' : ''}Эцсийн үнэ: худалдан авах өдрийн ханш + Premium.</p>}
            <label htmlFor="gift-phone">Утасны дугаар</label><input id="gift-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="9911 2233" required pattern="(\+976 ?)?[0-9]{4} ?[0-9]{4}" maxLength={15} title="8 оронтой утасны дугаар оруулна уу." disabled={busy} />
            <button className="gift-order-submit" type="submit" disabled={busy || (!pendingPrice && !!coupon.trim() && !quote?.coupon)}>{status === 'sending' ? 'Илгээж байна…' : 'Урьдчилсан захиалга илгээх'}</button>
            {!pendingPrice && !!coupon.trim() && !quote?.coupon && <p className="gift-order-note">Купоноо шалгах эсвэл кодыг арилгаж үргэлжлүүлнэ үү.</p>}
          </form>
        </>}
      </section>}
      {error && <p role="alert" className="gift-order-error">{error}</p>}
      <p role="status" className="gift-cart-notice">{notice}</p>
    </>}
  </dialog>;
}
