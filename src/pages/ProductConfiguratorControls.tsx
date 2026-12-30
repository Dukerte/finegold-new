import { PremiumLabel } from '../components/common/PremiumLabel';
import { PRODUCT_COLLECTIONS } from '../data/productCollections';
import type { GoldRateData } from '../hooks/useGoldRate';
import { PRODUCT_FEE_LABEL, type productPrice } from '../utils/productPricing';

export type ProductCollection = 'holiday' | 'mungunmod';

const holidayCollection = {
  id: 'holiday',
  name: 'Holiday Gift Set',
  sub: 'Au 999.9 · 0.5 г · 6 загвар',
  available: true,
} as const;
const collections = [holidayCollection, ...PRODUCT_COLLECTIONS];

export const productMoney = (value: number) => `₮${value.toLocaleString('en-US')}`;
export const hasProductRate = (rate: GoldRateData) => !rate.loading && rate.source !== 'fallback';
export const PRODUCT_APP_URL = 'https://onelink.to/xnesvy';

const purchaseChannels = {
  kiosk: { label: 'FGN Киоск', href: '/locations', icon: <><rect x='5' y='3' width='14' height='18' rx='2'/><path d='M8 6h8v7H8zM9 17h6'/></> },
  app: { label: 'FGN Гар утасны апп', href: PRODUCT_APP_URL, icon: <><rect x='6.5' y='2.5' width='11' height='19' rx='2.5'/><path d='M10 5h4M11 18.5h2'/></> },
  branch: { label: 'FGN салбарууд', href: '/locations', icon: <path d='M3 10h18L19 4H5l-2 6ZM5 10v10h14V10M10 20v-6h4v6M3 21h18'/> },
};

export function ProductPurchaseChannels({ channels }: {
  channels: { id: keyof typeof purchaseChannels; available: boolean; status?: string }[];
}) {
  return (
    <div className='products-channels'>
      <h3>Худалдан авах боломжтой</h3>
      <div className='products-channel-options'>
        {channels.map(({ id, available, status }) => {
          const { label, href, icon } = purchaseChannels[id];
          const content = <>
            <span className='products-channel-icon' aria-hidden='true'>
              <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round' strokeLinejoin='round'>{icon}</svg>
            </span>
            <span className='products-channel-name'>{label}</span>
            <span className='products-channel-status'><i />{status ?? (available ? 'Боломжтой' : 'Боломжгүй')}</span>
            {available && <span className='products-channel-arrow' aria-hidden='true'>↗</span>}
          </>;
          return available
            ? <a key={id} className='products-channel is-available' href={href}>{content}</a>
            : <div key={id} className='products-channel is-unavailable' aria-disabled='true'>{content}</div>;
        })}
      </div>
    </div>
  );
}

export function ProductCollectionSelect({ selected, onChange }: {
  selected: ProductCollection;
  onChange: (collection: ProductCollection) => void;
}) {
  return (
    <div className='products-collection-heading'>
      <p className='products-eyebrow'>ЦУГЛУУЛГА</p>
      <details className='products-collection-select'>
        <summary>
          <span>Коллекц: {selected === 'holiday' ? holidayCollection.name : 'Мөнгөн мод'}</span>
          <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' aria-hidden='true'><path d='m6 9 6 6 6-6'/></svg>
        </summary>
        <div className='products-collection-menu'>
          {collections.map(collection => (
            <button
              type='button'
              key={collection.id}
              disabled={!collection.available}
              aria-pressed={collection.id === selected}
              onClick={e => {
                e.currentTarget.closest('details')?.removeAttribute('open');
                if (collection.id === 'holiday' || collection.id === 'mungunmod') onChange(collection.id);
              }}
            >
              <span>{collection.name}<small>{collection.sub}</small></span>
              {collection.id === selected && <em>✓ Сонгосон</em>}
              {!collection.available && <em>Удахгүй</em>}
            </button>
          ))}
          <div className='products-gift-collections'>
            <a href='/executive'><span>Executive Gift Set<small>Special limited edition</small></span><span aria-hidden='true'>↗</span></a>
          </div>
        </div>
      </details>
    </div>
  );
}

export function ProductPricePanel({ rate, price, grams, customAmount, showPremium }: {
  showPremium?: boolean;
  rate: GoldRateData;
  price?: ReturnType<typeof productPrice>;
  grams?: number;
  customAmount?: number;
}) {
  const ready = hasProductRate(rate);
  return (
    <div className='products-price' aria-live='polite'>
      {ready && <span>{rate.rateDate.replaceAll('-', '.')} байдлаарх {rate.source === 'mongolbank' ? 'Монголбанк' : 'Монханс'} ханш · 1 гр</span>}
      <strong>{ready ? productMoney(rate.pricePerGram) : rate.loading ? 'Ханш уншиж байна…' : 'Ханш түр боломжгүй'}</strong>
      {ready && price && <div className='products-price-breakdown'>
        <div><span>Алтны суурь үнэ · {grams} гр</span><b>{productMoney(price.gold)}</b></div>
        <div>{showPremium ? <PremiumLabel /> : <span className='text-balance'>{PRODUCT_FEE_LABEL}</span>}<b>{productMoney(price.premium)}</b></div>
        <div className='products-price-total'><span>Нийт үнэ</span><b>{productMoney(price.total)}</b></div>
      </div>}
      {customAmount !== undefined && <div className='products-price-breakdown'><div className='products-price-total'><span>Худалдан авах дүн</span><b>{productMoney(Math.round(customAmount))}</b></div></div>}
    </div>
  );
}
