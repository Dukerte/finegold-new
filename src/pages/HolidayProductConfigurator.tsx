import { useEffect, useState, type CSSProperties } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { useGoldRate } from '../hooks/useGoldRate';
import { HOLIDAY_CARDS, HOLIDAY_CARD_GRAMS, type HolidayCard } from '../lib/giftPackages';
import { productPrice } from '../utils/productPricing';
import { ProductCollectionSelect, ProductPricePanel, ProductPurchaseChannels, type ProductCollection } from './ProductConfiguratorControls';

export function HolidayProductConfigurator({ onCollectionChange }: {
  onCollectionChange: (collection: ProductCollection) => void;
}) {
  const [selected, setSelected] = useState<HolidayCard>(HOLIDAY_CARDS[0]);
  const [view, setView] = useState<'front' | 'back' | '3d'>('front');
  const rate = useGoldRate();
  const price = productPrice(HOLIDAY_CARD_GRAMS, rate.pricePerGram);
  const image = view === 'back'
    ? `/holiday-preview/artwork/${selected.slug}-back.png`
    : `/holiday-preview/${selected.slug}-render.png`;

  useEffect(() => {
    const old = document.title;
    document.title = 'Fine Gold Nation — Holiday Gift Set';
    return () => { document.title = old; };
  }, []);

  function order() {
    window.dispatchEvent(new CustomEvent('fgn-product-order', { detail: { holidayCardId: selected.id } }));
  }

  return (
    <div className='products-page'>
      <Header solid onOrder={order} />
      <main>
        <section className='products-intro'>
          <h1>Үе дамжих<br /><em>Үнэт дурсамж</em></h1>
          <p className='products-lead'>Алганд багтах алт.<br />Сэтгэлд үлдэх бэлэг.</p>
          <span className='products-edition'>AU 999.9 <i /> 0.5 Г · 6 ЗАГВАР</span>
        </section>
        <section className='products-config products-holiday' id='collection' aria-label='Баярын алтан карт сонгох'>
          <div className='products-stage products-holiday-stage'>
            <div className='products-stage-label'><span>HOLIDAY GIFT SET</span><span>0.5 Г | AU 999.9</span></div>
            <div className='products-holiday-preview' data-view={view}>
              {view === '3d' ? (
                <iframe key={selected.slug} src={`/holiday-preview/index.html?card=${selected.slug}&embed=holiday-stage`} title={`${selected.name} — 3D харагдац`} />
              ) : (
                <img src={image} alt={`${selected.name} — ${view === 'back' ? 'арын' : 'нүүрэн'} тал`} width={view === 'back' ? 1009 : 680} height={view === 'back' ? 1600 : 850} />
              )}
            </div>
            <div className='products-dimensions-overlay'>54 × 85.6 мм<span>Картын хэмжээ</span></div>
            <div className='products-mode-controls' aria-label='Харагдац сонгох'>
              {([['front', 'Урд тал'], ['back', 'Ар тал'], ['3d', '3D үзэх']] as const).map(([key, label]) => (
                <button type='button' key={key} aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>
              ))}
            </div>
          </div>
          <div className='products-details'>
            <div className='products-selection'>
              <ProductCollectionSelect selected='holiday' onChange={onCollectionChange} />
              <h2>Holiday Gift Set</h2>
              <p className='products-detail-copy'>999.9 сорьцтой 0.5 г алттай шинэ жилийн бэлгийн карт. Баярын зургаан загвараас сонгоорой.</p>
              <fieldset>
                <legend>Картын загвар сонгох</legend>
                <div className='products-weights products-holiday-options'>
                  {HOLIDAY_CARDS.map(card => (
                    <button type='button' key={card.id} aria-pressed={card.id === selected.id}
                      onClick={() => setSelected(card)}>
                      <span className='products-holiday-swatch' style={{ '--holiday-card-tone': card.tone } as CSSProperties}>
                        <img src={`/holiday-preview/${card.slug}-render.png`} alt='' width='680' height='850' />
                      </span>
                      <span>{card.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className='products-purchase-details'>
              <dl>
                <div><dt>Сонгосон загвар</dt><dd>{selected.name}</dd></div>
                <div><dt>Алтны сорьц</dt><dd>Au 999.9</dd></div>
                <div><dt>Жин</dt><dd>{HOLIDAY_CARD_GRAMS} г</dd></div>
              </dl>
              <ProductPricePanel rate={rate} price={price} grams={HOLIDAY_CARD_GRAMS} />
              <ProductPurchaseChannels channels={[
                { id: 'kiosk', available: true, status: 'Санамсаргүй загвар' },
                { id: 'branch', available: true },
              ]} />
              <button type='button' className='products-order' onClick={order}>Захиалга өгөх <span aria-hidden='true'>↗</span></button>
              <a className='products-call' href='tel:77999999'>Зөвлөгөө авах · 7799-9999</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
