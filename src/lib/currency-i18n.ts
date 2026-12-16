export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
export type LanguageCode = 'en' | 'hi' | 'es' | 'ar' | 'de';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  INR: { symbol: '₹', rate: 1, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 0.0119, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.0094, label: 'GBP (£)' },
  AED: { symbol: 'AED ', rate: 0.0437, label: 'AED' },
};

const LOCALE_BY_CURRENCY: Record<CurrencyCode, string> = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
  AED: 'en-AE',
};

export function formatPrice(amountInINR: number, currency: CurrencyCode = 'INR'): string {
  const config = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
  const converted = (Number(amountInINR) || 0) * config.rate;
  const locale = LOCALE_BY_CURRENCY[currency] || 'en-IN';

  return `${config.symbol}${converted.toLocaleString(locale, {
    minimumFractionDigits: currency === 'INR' ? 0 : 2,
    maximumFractionDigits: currency === 'INR' ? 0 : 2,
  })}`;
}

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    searchPlaceholder: 'Search products, industrial machinery, suppliers, or SKUs...',
    b2cMode: 'Retail Store (B2C)',
    b2bMode: 'Wholesale & B2B',
    postRFQ: 'Post Buy Requirement (RFQ)',
    suppliers: 'Verified Suppliers',
    manufacturers: 'Manufacturers',
    cart: 'Cart',
    wishlist: 'Wishlist',
    orders: 'Orders',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    sendInquiry: 'Send Bulk Inquiry',
    moq: 'Min. Order',
  },
  hi: {
    searchPlaceholder: 'उत्पाद, औद्योगिक मशीनरी, आपूर्तिकर्ता या SKU खोजें...',
    b2cMode: 'रिटेल स्टोर (B2C)',
    b2bMode: 'थोक और B2B',
    postRFQ: 'खरीद आवश्यकता पोस्ट करें (RFQ)',
    suppliers: 'सत्यापित आपूर्तिकर्ता',
    manufacturers: 'निर्माता',
    cart: 'कार्ट',
    wishlist: 'विशलिस्ट',
    orders: 'ऑर्डर',
    addToCart: 'कार्ट में जोड़ें',
    buyNow: 'अभी खरीदें',
    sendInquiry: 'थोक पूछताछ भेजें',
    moq: 'न्यूनतम ऑर्डर',
  },
  es: {
    searchPlaceholder: 'Buscar productos, maquinaria industrial, proveedores...',
    b2cMode: 'Tienda Minorista (B2C)',
    b2bMode: 'Mayorista y B2B',
    postRFQ: 'Solicitar Cotización (RFQ)',
    suppliers: 'Proveedores Verificados',
    manufacturers: 'Fabricantes',
    cart: 'Carrito',
    wishlist: 'Lista de deseos',
    orders: 'Pedidos',
    addToCart: 'Añadir al carrito',
    buyNow: 'Comprar ahora',
    sendInquiry: 'Enviar consulta mayorista',
    moq: 'Pedido Mín.',
  },
  ar: {
    searchPlaceholder: 'ابحث عن المنتجات والآلات الصناعية والموردين...',
    b2cMode: 'متجر التجزئة (B2C)',
    b2bMode: 'الجملة و B2B',
    postRFQ: 'طلب عرض أسعار (RFQ)',
    suppliers: 'الموردون المعتمدون',
    manufacturers: 'المصنعون',
    cart: 'عربة التسوق',
    wishlist: 'المفضلة',
    orders: 'الطلبات',
    addToCart: 'أضف إلى السلة',
    buyNow: 'اشترِ الآن',
    sendInquiry: 'إرسال استفسار بالجملة',
    moq: 'الحد الأدنى للطلب',
  },
  de: {
    searchPlaceholder: 'Produkte, Industriemaschinen, Lieferanten suchen...',
    b2cMode: 'Einzelhandel (B2C)',
    b2bMode: 'Großhandel & B2B',
    postRFQ: 'Angebotsanfrage (RFQ)',
    suppliers: 'Verifizierte Lieferanten',
    manufacturers: 'Hersteller',
    cart: 'Warenkorb',
    wishlist: 'Wunschliste',
    orders: 'Bestellungen',
    addToCart: 'In den Warenkorb',
    buyNow: 'Jetzt kaufen',
    sendInquiry: 'Großhandelsanfrage',
    moq: 'Mindestbestellmenge',
  },
};
