'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Phone,
  MessageCircle,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Plus,
  Minus,
  Trash2,
  Lock,
  LogOut,
  PackagePlus,
  KeyRound,
  SlidersHorizontal,
  Pencil,
  ExternalLink,
  Image as ImageIcon,
  Video,
  FileText,
  IndianRupee,
  Upload,
  LayoutList,
  LayoutGrid,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Star,
  Cpu,
  Layers,
  Wrench,
  Eye,
} from 'lucide-react';
import { formatPrice } from '@/lib/currency-i18n';
import { loadCatalogProducts, saveCatalogProducts, readCatalogFromIndexedDB } from '@/lib/spe-store';
import {
  getDistinctImage,
  INITIAL_SPE_PRODUCTS,
  SPE_CATEGORIES,
  SpeProduct,
  toProductSlug,
} from '@/data/spe-catalog';
import { SpBrandHeaderLogo } from '@/components/SpBrandLogo';
import RichDescriptionEditor, { DescriptionBlock } from '@/components/RichDescriptionEditor';
type CartEntry = {
  product: SpeProduct;
  qty: number;
};

type SpecRow = {
  id: string;
  key: string;
  value: string;
};

type AuthRole = 'NONE' | 'SUPER_ADMIN' | 'SELLER';
type EditorTab = 'basic' | 'specs' | 'create';

type ExtendedProduct = SpeProduct & {
  unit?: string;
  warranty?: string;
  productionCapacity?: string;
  deliveryTime?: string;
  brochureName?: string;
  descriptionBlocks?: Array<{ id: string; type: 'text' | 'image'; content: string; caption?: string }>;
};

type CustomerReviewCard = {
  id: string;
  name: string;
  date: string;
  rating: number;
  comment: string;
  productTitle: string;
  productSlug: string;
};

const OWNER_EMAIL = 's.c.gudamalani1234@gmail.com';
const OWNER_PASS = 'spup_123!A';
const PHONE_DISPLAY = '+91 8290974829';
const PHONE_TEL = 'tel:+918290974829';
const WHATSAPP_NUMBER = '918290974829';
const MAX_PHOTOS = 13;

const DEFAULT_BANNER_TEXT =
  'Welcome to spestore.com (SP ENTERPRISES) — We Bring Advanced Tech & Industrial Goods From All Over The Globe To Your Doorstep Across India. Please Note Our Standard Delivery Time Is 4–10 Days, In Some Products It\'s 4–5 Days. We Accept PO\'s From Companies, Government Agencies, Defense, Universities, Schools and Colleges. Delivery Across India Only • GST Input Credit Available. T&C Applicable.';

const BRAND_ROW_ONE = [
  'Microsoft',
  'Livox',
  'NVIDIA',
  'Intel RealSense',
  'HTC VIVE',
  'bHaptics',
  'Raspberry Pi',
  'BOSCH',
];

const BRAND_ROW_TWO = [
  'Omron',
  'Hobbywing',
  'DFRobot',
  'Sipeed',
  'SUNNYSKY',
  'ATOMSTACK',
  'YIHUA',
  'SP ENTERPRISES',
];

const INITIAL_REVIEWS: CustomerReviewCard[] = [
  {
    id: 'rev-sp-1',
    name: 'Devesh "DeV"',
    date: '2026-04-14',
    rating: 5,
    comment:
      'Smooth procurement on spestore.com with proper GST invoice and fast dispatch across India.',
    productTitle: INITIAL_SPE_PRODUCTS[0]?.title || 'Featured Hardware',
    productSlug: toProductSlug(INITIAL_SPE_PRODUCTS[0]?.title || 'featured-hardware'),
  },
  {
    id: 'rev-sp-2',
    name: 'Vishnu Kant Chaudhary',
    date: '2026-04-13',
    rating: 5,
    comment:
      'Very alert response from SP ENTERPRISES team and clear technical specifications before order.',
    productTitle: INITIAL_SPE_PRODUCTS[1]?.title || 'Featured Sensor',
    productSlug: toProductSlug(INITIAL_SPE_PRODUCTS[1]?.title || 'featured-sensor'),
  },
  {
    id: 'rev-sp-3',
    name: 'Shibam Saha',
    date: '2026-04-13',
    rating: 5,
    comment:
      'Genuine hardware delivery for our lab project with dependable support and documentation.',
    productTitle: INITIAL_SPE_PRODUCTS[2]?.title || 'Edge AI Kit',
    productSlug: toProductSlug(INITIAL_SPE_PRODUCTS[2]?.title || 'edge-ai-kit'),
  },
  {
    id: 'rev-sp-4',
    name: 'Raghavendra Kulkarni',
    date: '2026-04-08',
    rating: 5,
    comment:
      'Easy PO and quote coordination for institutional research equipment across India.',
    productTitle: INITIAL_SPE_PRODUCTS[3]?.title || 'Industrial Kit',
    productSlug: toProductSlug(INITIAL_SPE_PRODUCTS[3]?.title || 'industrial-kit'),
  },
];

function productDetailHref(product: SpeProduct) {
  const slug = product.slug || toProductSlug(product.title);
  return `/products/${encodeURIComponent(slug)}`;
}

function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function readCartFromStorage(): CartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('spe_cart_v1');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

function calcProductScore(params: {
  title: string;
  price: string;
  description: string;
  photosCount: number;
  videosCount: number;
  brochureName: string;
  specRows: SpecRow[];
  moq: string;
}) {
  let score = 0;
  const words = params.title.trim().split(/\s+/).filter(Boolean).length;
  if (words >= 3) score += 15;
  if (Number(params.price) > 0) score += 15;
  if (params.description.trim().length >= 100) score += 20;
  if (params.photosCount >= 1) score += 15;
  if (params.photosCount >= 2) score += 10;
  if (params.videosCount >= 1) score += 5;
  if (params.brochureName.trim().length > 0) score += 5;
  const validSpecs = params.specRows.filter((r) => r.key.trim() && r.value.trim()).length;
  if (validSpecs >= 2) score += 10;
  if (params.moq.trim().length > 0) score += 5;
  return Math.min(100, score);
}

export default function HomePage() {
  const [products, setProducts] = useState<ExtendedProduct[]>(
    INITIAL_SPE_PRODUCTS as ExtendedProduct[]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [pageSize, setPageSize] = useState<number>(12);
  const [sortBy, setSortBy] = useState<string>('default');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [activeCardThumb, setActiveCardThumb] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ExtendedProduct | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
const ownerOtpTokenRef = useRef<string>('');
  // Auto-sliding Hero Featured Products
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [featuredOffset, setFeaturedOffset] = useState(0);
  const [reviewStartIdx, setReviewStartIdx] = useState(0);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetOtp, setResetOtp] = useState('');
const [resetOtpToken, setResetOtpToken] = useState('');
const [resetOtpVerified, setResetOtpVerified] = useState(false);
const [resetOtpSending, setResetOtpSending] = useState(false);
const [resetOtpVerifying, setResetOtpVerifying] = useState(false);

const handleSendResetOtp = async () => {
  const targetEmail = (resetEmail || loginEmail || '').trim().toLowerCase();
  if (!targetEmail) {
    setResetMessage('Please enter your email address first.');
    return;
  }
  setResetOtpSending(true);
  setResetOtpVerified(false);
  setResetOtpToken('');
  setResetMessage('');
  try {
    const res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: targetEmail, purpose: 'RESET_PASSWORD' }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.otpToken) {
      setResetOtpToken(data.otpToken);
      setResetMessage('OTP sent to your email. Check Inbox and Spam.');
    } else {
      setResetMessage(data?.error || 'Could not send OTP.');
    }
  } catch {
    setResetMessage('OTP service unavailable.');
  } finally {
    setResetOtpSending(false);
  }
};

const handleVerifyResetOtp = async () => {
  const targetEmail = (resetEmail || loginEmail || '').trim().toLowerCase();
  if (!resetOtpToken) {
    setResetMessage('Please request an OTP first.');
    return;
  }
  if (!resetOtp.trim()) {
    setResetMessage('Please enter the 6-digit OTP.');
    return;
  }
  setResetOtpVerifying(true);
  try {
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: targetEmail,
        otp: resetOtp.trim(),
        otpToken: resetOtpToken,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.verified) {
      setResetOtpVerified(true);
      setResetMessage('OTP verified. Enter your new password below.');
    } else {
      setResetOtpVerified(false);
      setResetMessage(data?.message || data?.error || 'Incorrect OTP.');
    }
  } catch {
    setResetOtpVerified(false);
    setResetMessage('Could not verify OTP.');
  } finally {
    setResetOtpVerifying(false);
  }
};
  const [showScrollUpBar, setShowScrollUpBar] = useState(false);
  const lastScrollYRef = useRef(0);

  const [bannerText, setBannerText] = useState(DEFAULT_BANNER_TEXT);
const [browseMenuOpen, setBrowseMenuOpen] = useState(false);
const browseBtnRef = useRef<HTMLButtonElement | null>(null);
const [browseMenuPos, setBrowseMenuPos] = useState<{ top: number; left: number }>({ top: 120, left: 16 });

useEffect(() => {
  if (!browseMenuOpen || !browseBtnRef.current) return;
  const rect = browseBtnRef.current.getBoundingClientRect();
  setBrowseMenuPos({
    top: Math.round(rect.bottom + 4),
    left: Math.round(Math.max(8, rect.left)),
  });
}, [browseMenuOpen]);
  const [hoveredMainCat, setHoveredMainCat] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('');
const [spotlightProductIds, setSpotlightProductIds] = useState<string[]>([
    '1',
    '2',
  ]);
  const [activeFooterDoc, setActiveFooterDoc] = useState<string | null>(null);
  const [showAccountModal, setShowAccountModal] = useState<boolean>(false);
  const [accountModalTab, setAccountModalTab] = useState<
    'login' | 'register' | 'profile' | 'orders' | 'addresses'
  >('login');
  const CATEGORY_TREE: {
    label: string;
    categoryValue: string;
    subCategories: { label: string; keywords: string[] }[];
  }[] = [
    {
      label: 'Computer Hardware & Accessories',
      categoryValue: 'Computer Hardware & Accessories',
      subCategories: [
        { label: 'Accessories', keywords: ['accessory', 'accessories', 'cable', 'adapter', 'hub', 'dock'] },
        { label: 'Computer Components', keywords: ['component', 'motherboard', 'ram', 'gpu', 'processor', 'card'] },
        { label: 'Desktop & Mini PC', keywords: ['desktop', 'pc', 'workstation', 'mini pc'] },
        { label: 'Keyboard & Mouse', keywords: ['keyboard', 'mouse', 'trackball', '3dconnexion', 'spacemouse'] },
        { label: 'Monitors & Displays', keywords: ['monitor', 'display', 'screen', 'touchscreen'] },
        { label: 'SBC (Single Board Computers)', keywords: ['sbc', 'raspberry', 'jetson', 'single board', 'nano', 'orin'] },
        { label: 'Drives & Storage', keywords: ['drive', 'storage', 'ssd', 'nvme', 'hard disk', 'memory'] },
      ],
    },
    {
      label: 'Electronics & Development Boards',
      categoryValue: 'Electronics & Development Boards',
      subCategories: [
        { label: 'Accessories', keywords: ['accessory', 'accessories', 'power', 'case', 'enclosure', 'cable'] },
        { label: 'Camera Modules', keywords: ['camera', 'csi', 'imx', 'vision', 'lens'] },
        { label: 'Development Board & Kits', keywords: ['board', 'kit', 'devkit', 'developer', 'jetson', 'arduino', 'esp32', 'fpga'] },
        { label: 'Modules & Sensors', keywords: ['module', 'sensor', 'lidar', 'radar', 'gps', 'imu'] },
      ],
    },
    {
      label: 'Smart Gadgets, AR & VR',
      categoryValue: 'Smart Gadgets, AR & VR',
      subCategories: [
        { label: 'Accessories', keywords: ['accessory', 'accessories', 'strap', 'controller', 'charger'] },
        { label: 'AR, VR & Mixed Reality', keywords: ['ar', 'vr', 'mixed reality', 'hololens', 'headset', 'quest', 'glasses', 'vision'] },
        { label: 'Smart Home & Security', keywords: ['smart home', 'door bell', 'doorbell', 'lock', 'automation', 'hub'] },
        { label: 'Wearable Tech', keywords: ['wearable', 'watch', 'ring', 'band', 'tracker'] },
      ],
    },
    {
      label: 'Media Players & Streaming Devices',
      categoryValue: 'Media Players & Streaming Devices',
      subCategories: [
        { label: 'Android TV & Media Players', keywords: ['media player', 'shield', 'android tv', 'box', '4k', 'player'] },
        { label: 'Streaming & Capture', keywords: ['stream', 'streaming', 'capture', 'encoder', 'hdmi'] },
        { label: 'Audio & Music Players', keywords: ['music', 'audio', 'dac', 'amplifier', 'speaker'] },
        { label: 'Accessories & Remotes', keywords: ['remote', 'controller', 'cable', 'stand', 'accessory'] },
      ],
    },
    {
      label: 'Camera & 3D Scanners',
      categoryValue: 'Camera & 3D Scanners',
      subCategories: [
        { label: '3D Scanners', keywords: ['3d scanner', 'scanner', '3d', 'lidar', 'depth', 'realsense'] },
        { label: 'Industrial & Depth Cameras', keywords: ['depth', 'stereo', 'industrial', 'machine vision', 'camera'] },
        { label: 'Microphone & Audio Gear', keywords: ['microphone', 'mic', 'audio', 'recorder'] },
        { label: 'Memory Cards & Accessories', keywords: ['memory', 'sd card', 'tripod', 'lens', 'accessory'] },
      ],
    },
    {
      label: 'Safety & Industrial Products',
      categoryValue: 'Safety & Industrial Products',
      subCategories: [
        { label: 'Automation Products', keywords: ['automation', 'plc', 'controller', 'relay', 'servo'] },
        { label: 'CNC Electronics', keywords: ['cnc', 'stepper', 'driver', 'spindle', 'motor'] },
        { label: 'Testing & Measurement', keywords: ['meter', 'oscilloscope', 'tester', 'analyzer', 'scientific'] },
        { label: 'Safety & Protective Gear', keywords: ['safety', 'helmet', 'glove', 'sensor', 'alarm'] },
      ],
    },
    {
      label: 'EEG & Brain Sensing Devices',
      categoryValue: 'EEG & Brain Sensing Devices',
      subCategories: [
        { label: 'EEG Headsets & Caps', keywords: ['eeg', 'headset', 'cap', 'bci', 'brain', 'neuro', 'emotiv', 'openbci', 'muse'] },
        { label: 'Electrodes & Sensors', keywords: ['electrode', 'sensor', 'gel', 'dry', 'channel'] },
        { label: 'Accessories & Kits', keywords: ['accessory', 'kit', 'dongle', 'receiver', 'cable'] },
      ],
    },
    {
      label: 'Other Main Products',
      categoryValue: 'Other Main Products',
      subCategories: [],
    },
  ];
const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [siteContent, setSiteContent] = useState<{
    siteName: string;
    logoSrc: string;
    topBannerText: string;
    heroBadge: string;
    servicesHeading: string;
    heroProductId?: string;
    heroProductIds?: string[];
  }>({
    siteName: 'SP ENTERPRISES',
    logoSrc: '/logo.png',
    topBannerText: DEFAULT_BANNER_TEXT,
    heroBadge: 'FLAGSHIP PRODUCT • SPESTORE.COM • XAVIER-NX-8GB',
    servicesHeading: 'SP ENTERPRISES Services',
    heroProductId: '',
    heroProductIds: [],
  });
  const [isSiteEditorOpen, setIsSiteEditorOpen] = useState(false);
  const [isSavingSiteContent, setIsSavingSiteContent] = useState(false);

  useEffect(() => {
    fetch('/api/site-content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === 'object') {
          setSiteContent((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveSiteContent = async () => {
    setIsSavingSiteContent(true);
    try {
      const res = await fetch('/api/site-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteContent),
      });
      if (res.ok) {
        setToastMsg('Site content saved!');
        setIsSiteEditorOpen(false);
      } else {
        setToastMsg('Save failed');
      }
    } catch {
      setToastMsg('Error saving content');
    } finally {
      setIsSavingSiteContent(false);
    }
  };
  const [editorTab, setEditorTab] = useState<EditorTab>('basic');
  const [role, setRole] = useState<AuthRole>('NONE');
  const [activeAccountEmail, setActiveAccountEmail] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [otpPending, setOtpPending] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');

  const [sellerProductTitle, setSellerProductTitle] = useState('');
  const [sellerCompany, setSellerCompany] = useState('');
  const [sellerPrice, setSellerPrice] = useState('');

  // Edit Existing Product States
  const [editingProductId, setEditingProductId] = useState<string>('spe-1');
  const [formTitle, setFormTitle] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formCategory, setFormCategory] = useState<string>(SPE_CATEGORIES[1]);
  const [formPrice, setFormPrice] = useState('');
  const [formUnit, setFormUnit] = useState('Piece');
  const [formOriginalPrice, setFormOriginalPrice] = useState('');
  const [formMoq, setFormMoq] = useState('1 Unit');
  const [formProductionCapacity, setFormProductionCapacity] = useState('50 Units / Month');
  const [formDeliveryTime, setFormDeliveryTime] = useState('4–10 Days (Across India Only)');
  const [formWarranty, setFormWarranty] = useState('1 Year');
  const [formImage, setFormImage] = useState('');
  const [formGalleryList, setFormGalleryList] = useState<string[]>([]);
  const [formShowcaseList, setFormShowcaseList] = useState<string[]>([]);
  const [formVideosList, setFormVideosList] = useState<string[]>([]);
  const [formBrochureName, setFormBrochureName] = useState('');
  const [formGalleryUrlInput, setFormGalleryUrlInput] = useState('');
  const [formVideoUrlInput, setFormVideoUrlInput] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formFeaturesText, setFormFeaturesText] = useState('');
  const [formSpecRows, setFormSpecRows] = useState<SpecRow[]>([]);
  const [formDescBlocks, setFormDescBlocks] = useState<
  Array<{ id: string; type: 'text' | 'image'; content: string; caption?: string }>
>([]);
const [newDescBlocks, setNewDescBlocks] = useState<
  Array<{ id: string; type: 'text' | 'image'; content: string; caption?: string }>
>([]);
  // Create New Product States
  const [newTitle, setNewTitle] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newCategory, setNewCategory] = useState<string>(SPE_CATEGORIES[1]);
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState('Piece');
  const [newOriginalPrice, setNewOriginalPrice] = useState('');
  const [newMoq, setNewMoq] = useState('1 Unit');
  const [newProductionCapacity, setNewProductionCapacity] = useState('50 Units / Month');
  const [newDeliveryTime, setNewDeliveryTime] = useState('4–10 Days (Across India Only)');
  const [newWarranty, setNewWarranty] = useState('1 Year');
  const [newMainImage, setNewMainImage] = useState('');
  const [newGalleryList, setNewGalleryList] = useState<string[]>([]);
  const [newVideosList, setNewVideosList] = useState<string[]>([]);
  const [newBrochureName, setNewBrochureName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSpecRows, setNewSpecRows] = useState<SpecRow[]>([
    { id: 'ns-1', key: 'Application', value: '' },
    { id: 'ns-2', key: 'Technology', value: '' },
    { id: 'ns-3', key: 'Interface', value: '' },
    { id: 'ns-4', key: 'Delivery Area', value: 'Across India Only' },
  ]);

  const loadProductIntoEditor = (item: ExtendedProduct, tab: EditorTab = 'basic') => {
    setEditingProductId(item.id);
    setFormTitle(item.title);
    setFormModel(item.model);
    setFormCategory(item.category);
    setFormPrice(String(item.priceINR));
    setFormUnit(item.unit || 'Piece');
    setFormOriginalPrice(String(item.originalPriceINR));
    setFormMoq(item.moq || '1 Unit');
    setFormProductionCapacity(item.productionCapacity || '50 Units / Month');
    setFormDeliveryTime(item.deliveryTime || item.importDays || '4–10 Days (Across India Only)');
    setFormWarranty(item.warranty || '1 Year');
    setFormImage(item.image);
    setFormGalleryList(item.gallery && item.gallery.length > 0 ? item.gallery : [item.image]);
    setFormShowcaseList(item.showcaseImages || []);
    setFormVideosList(item.videos || []);
    setFormBrochureName(item.brochureName || '');
    setFormDescription(item.description);
    setFormDescBlocks(Array.isArray(item.descriptionBlocks) ? item.descriptionBlocks : []);
    setFormFeaturesText(item.features.join('\n'));
    const rows = Object.entries(item.specs).map(([k, v], idx) => ({
      id: `sr-${item.id}-${idx}`,
      key: k,
      value: v,
    }));
    setFormSpecRows(rows.length > 0 ? rows : [{ id: 'sr-default', key: '', value: '' }]);
    setEditorTab(tab);
  };

  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      const loaded = loadCatalogProducts() as ExtendedProduct[];
      setProducts(loaded);
      setCart(readCartFromStorage());
      return loaded;
    };
    void fetch('/api/catalog-sync', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!active || !Array.isArray(data?.products) || data.products.length === 0) return;
      const synced = data.products as ExtendedProduct[];
      setProducts(synced);
      saveCatalogProducts(synced);
    })
    .catch(() => {});
    const loaded = syncFromStorage();
    if (loaded[0]) {
      loadProductIntoEditor(loaded[0], 'basic');
    }

    void readCatalogFromIndexedDB().then((dbProducts) => {
      if (!active || !Array.isArray(dbProducts) || dbProducts.length === 0) return;
      const typedDbProducts = dbProducts as ExtendedProduct[];
      setProducts(typedDbProducts);
      if (typedDbProducts[0]) {
        loadProductIntoEditor(typedDbProducts[0], 'basic');
      }
    });

    try {
      const savedRole = localStorage.getItem('spe_role_v1') as AuthRole | null;
      const savedEmail = localStorage.getItem('spe_role_email_v1') || '';
      const savedBanner = localStorage.getItem('spe_banner_v1');
      if (savedRole === 'SUPER_ADMIN' || savedRole === 'SELLER') {
        setRole(savedRole);
        setActiveAccountEmail(savedEmail);
      }
      if (savedBanner && !savedBanner.toLowerCase().includes('indiamart') && !savedBanner.toLowerCase().includes('devi store')) {
        setBannerText(savedBanner);
      } else {
        setBannerText(DEFAULT_BANNER_TEXT);
      }
      if (window.location.search.includes('openCart=1')) {
        setIsCartOpen(true);
      }
    } catch {
      // ignore
    }

    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 220 && currentY < lastScrollYRef.current) {
        setShowScrollUpBar(true);
      } else if (currentY <= 140 || currentY > lastScrollYRef.current) {
        setShowScrollUpBar(false);
      }
      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  // Auto-rotate Hero Slider every 4.5 seconds
  useEffect(() => {
    const slidesCount = Math.min(6, products.length);
    if (slidesCount <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % slidesCount);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [products.length]);

  // Auto-rotate Reviews every 4 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setReviewStartIdx((prev) => (prev + 1) % INITIAL_REVIEWS.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

 const updateAndPersistProducts = (nextList: ExtendedProduct[]) => {
    setProducts(nextList);
    saveCatalogProducts(nextList);

    void fetch('/api/catalog-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: nextList }),
    }).catch(() => {});
  };

  const persistCart = (nextCart: CartEntry[]) => {
    setCart(nextCart);
    try {
      localStorage.setItem('spe_cart_v1', JSON.stringify(nextCart));
    } catch {
      // ignore
    }
  };

  const addToCart = (product: ExtendedProduct) => {
    const existing = cart.find((c) => c.product.id === product.id);
    const nextCart = existing
      ? cart.map((c) => (c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c))
      : [...cart, { product, qty: 1 }];
    persistCart(nextCart);
    showToast(`Added to Cart: ${product.title}`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    const nextCart = cart
      .map((c) => (c.product.id === productId ? { ...c, qty: c.qty + delta } : c))
      .filter((c) => c.qty > 0);
    persistCart(nextCart);
  };

  const removeFromCart = (productId: string) => {
    persistCart(cart.filter((c) => c.product.id !== productId));
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const cleanEmail = loginEmail.trim().toLowerCase();
  const cleanPass = loginPass.trim();

  if (!cleanEmail || !cleanPass) {
    setLoginError('Please enter Email and Password.');
    return;
  }

  setLoginError('');

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: cleanPass }),
    });
    const data = await res.json();

    if (res.ok && data?.ok && data?.role === 'SUPER_ADMIN') {
      setRole('SUPER_ADMIN');
      setActiveAccountEmail(data.email);
      setLoginPass('');
      try {
        window.localStorage.setItem('spe_role_v1', 'SUPER_ADMIN');
        window.localStorage.setItem('spe_role_email_v1', data.email);
      } catch {
        // ignore storage write errors
      }
      if (products[0]) loadProductIntoEditor(products[0], 'basic');
      showToast('Super Admin Unlocked — spestore.com Catalog Studio');
      return;
    }

    if (data?.action === 'REGISTER') {
      setLoginError("This is not an admin ID. Please register first.");
      return;
    }

    setOtpPending(false);
    setOtpInput('');
    setLoginError(data?.error || 'Password galat hai.');
  } catch {
    setLoginError('Login service unavailable. Try again.');
  }
};

const handleForgotPasswordSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  setResetMessage("OTP verification is not ready yet. Password reset is disabled without OTP.");
};

  const handleLogout = () => {
    setRole('NONE');
    setActiveAccountEmail('');
    setOtpPending(false);
    setLoginPass('');
    localStorage.removeItem('spe_role_v1');
    localStorage.removeItem('spe_role_email_v1');
    showToast('Logged out');
  };

  const openEditorForProduct = (item: ExtendedProduct, tab: EditorTab = 'basic') => {
    if (role !== 'SUPER_ADMIN') {
      setIsAuthModalOpen(true);
      showToast('Login with s.c.gudamalani1234@gmail.com to edit any product');
      return;
    }
    loadProductIntoEditor(item, tab);
    setIsAuthModalOpen(true);
  };

  const handleUploadFiles = async (
    files: FileList | null,
    currentCount: number,
    maxAllowed: number,
    onDone: (dataUrls: string[]) => void
  ) => {
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, maxAllowed - currentCount);
    if (remaining <= 0) {
      showToast(`Maximum ${maxAllowed} photos allowed.`);
      return;
    }
    const takeCount = Math.min(files.length, remaining);
    const urls: string[] = [];
    for (let i = 0; i < takeCount; i++) {
      const dataUrl = await fileToDataUrl(files[i]);
      if (dataUrl) urls.push(dataUrl);
    }
    onDone(urls);
    showToast(`${urls.length} file(s) uploaded!`);
  };

  const handleSaveEditedProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const target = products.find((p) => p.id === editingProductId) || products[0];
    if (!target) return;

    const priceNum = Math.max(1, Number(formPrice) || target.priceINR);
    const origNum =
      Number(formOriginalPrice) > priceNum
        ? Number(formOriginalPrice)
        : Math.round(priceNum * 1.15);
    const discountPercent = Math.max(
      1,
      Math.round(((origNum - priceNum) / origNum) * 100)
    );

    const primaryImage = getDistinctImage(products.indexOf(target), formImage);
    const finalGallery =
      formGalleryList.length > 0 ? formGalleryList.slice(0, MAX_PHOTOS) : [primaryImage];

    const parsedFeatures = formFeaturesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextSpecs: Record<string, string> = {};
    formSpecRows.forEach((row) => {
      if (row.key.trim() && row.value.trim()) {
        nextSpecs[row.key.trim()] = row.value.trim();
      }
    });

    const nextTitle = formTitle.trim() || target.title;

    const updated: ExtendedProduct[] = products.map((p) => {
      if (p.id !== target.id) return p;
      return {
        ...p,
        title: nextTitle,
        slug: toProductSlug(nextTitle),
        model: formModel.trim() || p.model,
        category: formCategory,
        priceINR: priceNum,
        originalPriceINR: origNum,
        discountPercent,
        unit: formUnit.trim() || 'Piece',
        moq: formMoq.trim() || p.moq,
        productionCapacity: formProductionCapacity.trim() || '50 Units / Month',
        deliveryTime: formDeliveryTime.trim() || '4–10 Days (Across India Only)',
        warranty: formWarranty.trim() || '1 Year',
        importDays: formDeliveryTime.trim() || p.importDays,
        image: primaryImage,
        gallery: finalGallery,
        showcaseImages: formShowcaseList,
        videos: formVideosList,
        brochureName: formBrochureName.trim(),
        description: formDescription.trim() || p.description,
        descriptionBlocks: formDescBlocks,
        features: parsedFeatures.length > 0 ? parsedFeatures : p.features,
        specs: Object.keys(nextSpecs).length > 0 ? nextSpecs : p.specs,
      };
    });

    updateAndPersistProducts(updated);
    showToast(`Saved & Published: ${nextTitle}`);
  };

  const handleCreateNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrice) return;

    const priceNum = Math.max(1, Number(newPrice) || 0);
    const origNum =
      Number(newOriginalPrice) > priceNum
        ? Number(newOriginalPrice)
        : Math.round(priceNum * 1.15);
    const discountPercent = Math.max(
      1,
      Math.round(((origNum - priceNum) / origNum) * 100)
    );

    const imgUrl = getDistinctImage(products.length, newMainImage);
    const gallery = [imgUrl, ...newGalleryList]
      .filter(Boolean)
      .slice(0, MAX_PHOTOS);

    const createdSpecs: Record<string, string> = {};
    newSpecRows.forEach((row) => {
      if (row.key.trim() && row.value.trim()) {
        createdSpecs[row.key.trim()] = row.value.trim();
      }
    });

    const cleanTitle = newTitle.trim();
    const created: ExtendedProduct = {
      id: `spe-${Date.now()}`,
      slug: toProductSlug(cleanTitle),
      sku: `SPE-${Math.floor(100 + Math.random() * 900)}`,
      model: newModel.trim() || 'SPE-SPEC',
      title: cleanTitle,
      category: newCategory,
      priceINR: priceNum,
      originalPriceINR: origNum,
      discountPercent,
      unit: newUnit.trim() || 'Piece',
      inStock: true,
      moq: newMoq.trim() || '1 Unit',
      productionCapacity: newProductionCapacity.trim() || '50 Units / Month',
      deliveryTime: newDeliveryTime.trim() || '4–10 Days (Across India Only)',
      warranty: newWarranty.trim() || '1 Year',
      importDays: newDeliveryTime.trim() || '4–10 Days (Across India Only)',
      image: imgUrl,
      gallery,
      showcaseImages: gallery,
      videos: newVideosList,
      brochureName: newBrochureName.trim(),
      description:
        newDescription.trim() ||
        `${cleanTitle} available on spestore.com with delivery across India and GST input credit.`,
      features: [
        'Published on spestore.com (SP ENTERPRISES)',
        'Inc. All Taxes & With GST Input Credit',
        `Warranty: ${newWarranty || '1 Year'} • Delivery across India only`,
      ],
      specs:
        Object.keys(createdSpecs).length > 0
          ? createdSpecs
          : {
              'Product / Service Code': newModel.trim() || 'SPE-SPEC',
              Warranty: newWarranty || '1 Year',
              'Delivery Time': newDeliveryTime || '4–10 Days (Across India Only)',
            },
      reviews: [],
      descriptionBlocks: newDescBlocks,
    };

    updateAndPersistProducts([created, ...products]);
    setNewTitle('');
    setNewModel('');
    setNewPrice('');
    setNewOriginalPrice('');
    setNewMainImage('');
    setNewGalleryList([]);
    setNewVideosList([]);
    setNewBrochureName('');
    setNewDescription('');
    setNewSpecRows([
      { id: `ns-${Date.now()}-1`, key: 'Application', value: '' },
      { id: `ns-${Date.now()}-2`, key: 'Technology', value: '' },
      { id: `ns-${Date.now()}-3`, key: 'Interface', value: '' },
      { id: `ns-${Date.now()}-4`, key: 'Delivery Area', value: 'Across India Only' },
    ]);
    loadProductIntoEditor(created, 'basic');
    showToast(`Created & Published: ${created.title}`);
  };

  const handleDeleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    updateAndPersistProducts(updated);
    if (editingProductId === id && updated[0]) {
      loadProductIntoEditor(updated[0], 'basic');
    }
    showToast('Product removed');
  };

  const handleSellerSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerProductTitle.trim()) return;
    const msg =
      `Hello spestore.com (Seller Request from ${activeAccountEmail}):\n` +
      `Company: ${sellerCompany || 'Verified Seller'}\n` +
      `Product: ${sellerProductTitle}\n` +
      `Price: ₹${sellerPrice || 'On Request'}`;
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
    setSellerProductTitle('');
    setSellerPrice('');
    showToast('Seller proposal sent via WhatsApp');
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('spe_banner_v1', bannerText);
    showToast('Banner updated');
  };

 const selectedHeroProducts = Array.isArray(siteContent.heroProductIds)
    ? products
        .filter((p) => siteContent.heroProductIds!.includes(String(p.id)))
        .slice(0, 6)
    : [];

  const pinnedHeroProduct = siteContent.heroProductId
    ? products.find((p) => String(p.id) === String(siteContent.heroProductId))
    : undefined;

  const heroSlides =
    selectedHeroProducts.length > 0
      ? selectedHeroProducts
      : products.slice(0, Math.min(6, products.length));

  const activeHeroProduct =
    pinnedHeroProduct ||
    heroSlides[heroSlideIdx % Math.max(1, heroSlides.length)] ||
    products[0];

 const activeSubObj = CATEGORY_TREE.find(
    (c) => c.categoryValue === selectedCategory
  )?.subCategories.find((s) => s.label === selectedSubCategory);

  const filteredProducts = products
    .filter((item) => {
      const matchesCat =
        selectedCategory === 'All Categories' ||
        String(item.category || '').trim().toLowerCase() ===
          String(selectedCategory || '').trim().toLowerCase();

      const hay = `${item.title} ${item.model} ${item.sku} ${item.description} ${Object.values(item.specs || {}).join(' ')}`.toLowerCase();
      const matchesSub =
        !selectedSubCategory ||
        !activeSubObj ||
        activeSubObj.keywords.some((kw) => hay.includes(kw.toLowerCase()));

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesSub && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceINR - b.priceINR;
      if (sortBy === 'price-desc') return b.priceINR - a.priceINR;
      if (sortBy === 'name-asc') return a.title.localeCompare(b.title);
      return 0;
    });

  const visibleProducts = filteredProducts.slice(0, pageSize);
  const currentEditingProduct =
    products.find((p) => p.id === editingProductId) || products[0];

  const featuredWindow = Array.from({
    length: Math.min(3, filteredProducts.length),
  }).map(
    (_, idx) => filteredProducts[(featuredOffset + idx) % filteredProducts.length]
  );
  const visibleReviews = Array.from({ length: Math.min(3, INITIAL_REVIEWS.length) }).map(
    (_, idx) => INITIAL_REVIEWS[(reviewStartIdx + idx) % INITIAL_REVIEWS.length]
  );

  const activePhotosCount =
    editorTab === 'create'
      ? (newMainImage ? 1 : 0) + newGalleryList.length
      : (formImage ? 1 : 0) + formGalleryList.length;

  const activeScore =
    editorTab === 'create'
      ? calcProductScore({
          title: newTitle,
          price: newPrice,
          description: newDescription,
          photosCount: activePhotosCount,
          videosCount: newVideosList.length,
          brochureName: newBrochureName,
          specRows: newSpecRows,
          moq: newMoq,
        })
      : calcProductScore({
          title: formTitle,
          price: formPrice,
          description: formDescription,
          photosCount: activePhotosCount,
          videosCount: formVideosList.length,
          brochureName: formBrochureName,
          specRows: formSpecRows,
          moq: formMoq,
        });

  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalCartValue = cart.reduce(
    (sum, item) => sum + item.product.priceINR * item.qty,
    0
  );

  const cartWhatsAppMessage =
    cart.length === 0
      ? `Hello spestore.com (SP ENTERPRISES), I want to enquire about tech/industrial products for India delivery.`
      : `Hello spestore.com (SP ENTERPRISES), I want to order/enquire for India delivery:\n\n` +
        cart
          .map(
            (c, i) =>
              `${i + 1}. ${c.product.title} (Model: ${c.product.model}) x ${c.qty} = ${formatPrice(
                c.product.priceINR * c.qty,
                'INR'
              )}`
          )
          .join('\n') +
        `\n\nEstimated Total: ${formatPrice(totalCartValue, 'INR')} (Inc. All Taxes & With GST Input Credit)`;

  return (
    <div id="top" className="min-h-screen bg-[#F4F6F9] text-[#0F1111]">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#071426] text-white border border-[#D7AF5A] px-4 py-2.5 rounded-md shadow-xl text-xs sm:text-sm font-semibold">
          {toastMsg}
        </div>
      )}

      {/* Scroll-Up Navigation Header */}
      {showScrollUpBar && (
        <div className="fixed top-0 inset-x-0 z-40 bg-white border-b border-gray-200 shadow-md transition-all">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
            <a href="#top">
              <SpBrandHeaderLogo darkText compact />
            </a>

            <nav className="hidden md:flex items-center gap-6 text-xs font-bold tracking-wider text-[#0F172A] uppercase">
              <a href="#top" className="hover:text-[#0071E3]">HOME</a>
              <a href="#categories" className="hover:text-[#0071E3]">CATEGORIES</a>
              <a href="#featured" className="hover:text-[#0071E3]">FEATURED</a>
              <a href="#reviews" className="hover:text-[#0071E3]">REVIEWS</a>
              <a href="#catalog" className="text-[#0071E3]">SHOP</a>
              <a href="#contact" className="hover:text-[#0071E3]">CONTACT US</a>
            </nav>

            <div className="flex items-center gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="text-[#0F172A] hover:text-[#0071E3] uppercase"
              >
                {role === 'SUPER_ADMIN' ? 'SP STUDIO' : 'LOGIN / REGISTER'}
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative inline-flex items-center gap-1.5 bg-[#071426] text-[#E5C16C] px-3 py-1.5 rounded-sm font-extrabold"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{totalCartItems}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Announcement Bar (SP ENTERPRISES / spestore.com) */}
      <div className="bg-gradient-to-r from-[#071426] via-[#0B2545] to-[#071426] text-white text-[11px] sm:text-xs py-1.5 px-4 border-b border-[#D7AF5A]/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium truncate text-[#F6E299]">{bannerText}</p>
          <div className="flex items-center gap-3 font-bold shrink-0">
            <a href={PHONE_TEL} className="inline-flex items-center gap-1 hover:text-[#FFD814]">
              <Phone className="w-3.5 h-3.5" /> {PHONE_DISPLAY}
            </a>
            <a
              href={buildWhatsAppUrl('Hello spestore.com (SP ENTERPRISES), I need assistance.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-[#25D366] text-[#0B1626] px-2 py-0.5 rounded font-extrabold"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white text-[#0F1111] sticky top-0 z-30 shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap lg:flex-nowrap items-center gap-3">
          <a href="#top" className="shrink-0">
            <img
  src={siteContent.logoSrc}
  alt="SP Enterprises Logo"
  className="h-30 w-auto max-w-[160px] object-contain mix-blend-multiply"
/>
          </a>
         <div className="flex-1 w-full flex flex-col gap-1">
  <span className="text-xl sm:text-2xl font-black tracking-[0.2em] text-[#0F1111] uppercase">
  ENTERPRISES
</span>
          <div className="relative w-full h-11 flex items-stretch bg-white border border-gray-300">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for products"
            className="flex-1 px-4 text-sm text-[#0F1111] placeholder:text-gray-500 focus:outline-none"
          />{searchQuery.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-[#0F1111] rounded-md shadow-2xl border border-gray-200 z-50 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200 max-h-80 overflow-y-auto">
            {filteredProducts.slice(0, 6).map((item) => (
              <a
                key={item.id}
                href={productDetailHref(item)}
                className="flex items-center gap-3 p-3 hover:bg-gray-50 transition"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-14 h-14 object-contain bg-white border border-gray-100 rounded p-1 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#0F1111] line-clamp-2">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-gray-400 line-through">
                    {formatPrice(item.originalPriceINR, 'INR')}
                  </p>
                  <p className="text-xs font-extrabold text-[#0071E3]">
                    {formatPrice(item.priceINR, 'INR')}
                  </p>
                  <p className="text-[10px] text-gray-500 leading-tight">
                    (Inc. All Taxes And With GST Input Credit)
                  </p>
                </div>
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full py-2.5 bg-gray-50 hover:bg-gray-100 border-t border-gray-200 text-xs font-extrabold tracking-wider text-[#0F1111] uppercase cursor-pointer"
          >
            VIEW ALL RESULTS ({filteredProducts.length})
          </button>
        </div>
      )}
            <select
            aria-label="Select Category"
            value={selectedCategory}
          onChange={(e) => {
                    setSearchQuery('');
                    setSelectedCategory(e.target.value);
                    setTimeout(() => {
                      const el = document.getElementById('catalog');
                      if (el) {
                        const y = el.getBoundingClientRect().top + window.scrollY - 130;
                        window.scrollTo({ top: y, behavior: 'smooth' });
                      }
                    }, 50);
                  }}
            className="hidden md:block bg-white hover:bg-gray-50 text-gray-500 text-xs font-medium tracking-wider uppercase px-4 border-l border-gray-200 focus:outline-none cursor-pointer"
          >
            {SPE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                 {cat === 'All Categories' ? 'SELECT CATEGORY' : cat}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="bg-white hover:bg-gray-50 text-gray-600 px-4 border-l border-gray-200 flex items-center justify-center cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-5 h-5 stroke-[1.75]" />
          </button>
        </div>
</div>
          <div className="flex items-center gap-2.5 text-xs sm:text-sm shrink-0">
           <button
  type="button"
  onClick={() => setIsAuthModalOpen(true)}
  className="text-[#0F1111] hover:text-[#0066CC] px-3 py-2 text-xs sm:text-sm font-bold tracking-wide uppercase whitespace-nowrap cursor-pointer"
>
  LOGIN / REGISTER
</button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-1.5 bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] px-3.5 py-2 rounded-sm font-extrabold whitespace-nowrap shadow-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              <span className="bg-[#071426] text-[#FFD814] text-xs font-black px-1.5 py-0.2 rounded-full">
                {totalCartItems}
              </span>
            </button>
          </div>
        </div>

      </header>
<nav className="w-full bg-white border-t border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-6 sm:gap-8 h-11 text-xs sm:text-sm font-extrabold tracking-wide uppercase text-[#0F1111] overflow-x-auto">
         <div
            className="relative"
            onMouseEnter={() => setBrowseMenuOpen(true)}
            onMouseLeave={() => {
              setBrowseMenuOpen(false);
              setHoveredMainCat(null);
            }}
          >
            <button
            ref={browseBtnRef}
              type="button"
              onClick={() => setBrowseMenuOpen((prev) => !prev)}
              className="flex items-center justify-between gap-3 bg-[#0F1111] hover:bg-black text-white px-4 py-2.5 text-xs font-bold tracking-wide whitespace-nowrap"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex flex-col gap-1">
                  <span className="w-4 h-0.5 bg-white block" />
                  <span className="w-4 h-0.5 bg-white block" />
                  <span className="w-4 h-0.5 bg-white block" />
                </span>
                <span>
                  {selectedCategory !== 'All Categories'
                    ? selectedSubCategory
                      ? `${selectedCategory} › ${selectedSubCategory}`
                      : selectedCategory
                    : 'BROWSE CATEGORIES'}
                </span>
              </span>
              <span className="text-[10px] opacity-80">▼</span>
            </button>

            {browseMenuOpen && (
              <div style={{ top: `${browseMenuPos.top}px`, left: `${browseMenuPos.left}px` }} className="fixed z-[9999] flex bg-white border border-gray-300 shadow-2xl">
                <div className="w-72 divide-y divide-gray-200 bg-white">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All Categories');
                      setSelectedSubCategory('');
                      setSearchQuery('');
                      setBrowseMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm font-semibold flex items-center justify-between transition-colors ${
                      selectedCategory === 'All Categories'
                        ? 'bg-[#0F1111] text-white'
                        : 'text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <span>All Categories (Show Full Store)</span>
                  </button>

                  {CATEGORY_TREE.map((cat) => {
                    const hasSubs = cat.subCategories.length > 0;
                    const isHovered = hoveredMainCat === cat.label;
                    const isSelected = selectedCategory === cat.categoryValue;
                    return (
                      <div
                        key={cat.label}
                        onMouseEnter={() => setHoveredMainCat(cat.label)}
                        className={`flex items-center justify-between transition-colors ${
                          isHovered
                            ? 'bg-gray-100 text-black'
                            : isSelected
                            ? 'bg-gray-50 font-bold text-black'
                            : 'text-gray-800 hover:bg-gray-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.categoryValue);
                            setSelectedSubCategory('');
                            setSearchQuery('');
                            setBrowseMenuOpen(false);
                            setHoveredMainCat(null);
                            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="flex-1 text-left px-4 py-3 text-sm font-medium leading-snug"
                        >
                          {cat.label}
                        </button>
                        {hasSubs && (
                          <span className="pr-3 text-gray-400 text-xs font-bold">›</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {hoveredMainCat &&
                  (() => {
                    const activeNode = CATEGORY_TREE.find(
                      (c) => c.label === hoveredMainCat
                    );
                    if (!activeNode || activeNode.subCategories.length === 0) {
                      return null;
                    }
                    return (
                      <div className="w-64 bg-white border-l border-gray-200 py-2 px-2 flex flex-col justify-start">
                        <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100 mb-1">
                          {activeNode.label}
                        </div>
                        {activeNode.subCategories.map((sub) => (
                          <button
                            key={sub.label}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(activeNode.categoryValue);
                              setSelectedSubCategory(sub.label);
                              setSearchQuery('');
                              setBrowseMenuOpen(false);
                              setHoveredMainCat(null);
                              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-3 py-2.5 text-sm rounded transition-colors ${
                              selectedCategory === activeNode.categoryValue &&
                              selectedSubCategory === sub.label
                                ? 'bg-[#0F1111] text-white font-semibold'
                                : 'text-gray-600 hover:text-black hover:bg-gray-100'
                            }`}
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
              </div>
            )}
          </div>
          <a href="#top" className="text-[#0066CC] hover:text-[#0052A3] whitespace-nowrap">
            HOME
          </a>
          <a href="#about" className="hover:text-[#0066CC] whitespace-nowrap">
            ABOUT US
          </a>
          <a href="#why-us" className="hover:text-[#0066CC] whitespace-nowrap">
            WHY US
          </a>
          <a href="#faqs" className="hover:text-[#0066CC] whitespace-nowrap">
            FAQS
          </a>
          <a href="#shop" className="hover:text-[#0066CC] whitespace-nowrap">
            SHOP
          </a>
          <a href="#contact" className="hover:text-[#0066CC] whitespace-nowrap">
            CONTACT US
          </a>
        </div>
      </nav>
      {selectedCategory === 'All Categories' && (
        <>
      {/* Hero Section: Browse Categories + Auto-Sliding Main Products Carousel */}
      <section className="max-w-7xl mx-auto px-4 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

          {/* Auto-Sliding Main Product Banner */}
          <div className="lg:col-span-12 relative bg-white border border-[#D5D9D9] rounded-sm p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm overflow-hidden">
            <div className="space-y-3 max-w-xl z-10">
              <div className="inline-flex items-center gap-2 bg-[#071426] text-[#E5C16C] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-sm">
                <span>FLAGSHIP PRODUCT • spestore.com</span>
                <span>•</span>
                <span>{activeHeroProduct.model}</span>
              </div>

              <a
                href={productDetailHref(activeHeroProduct)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-2xl sm:text-3xl font-black text-[#0F172A] hover:text-[#0066CC] leading-tight block"
              >
                {activeHeroProduct.title}
              </a>

              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-3">
                {activeHeroProduct.description}
              </p>

              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-black text-[#0066CC]">
                  {formatPrice(activeHeroProduct.priceINR, 'INR')}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(activeHeroProduct.originalPriceINR, 'INR')}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-sm">
                  -{activeHeroProduct.discountPercent}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={productDetailHref(activeHeroProduct)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0071E3] hover:bg-[#005BB5] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-sm inline-flex items-center gap-1.5 transition"
                >
                  Open Product Page <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hello spestore.com (SP ENTERPRISES), I want Best Quote for:\nProduct: ${activeHeroProduct.title} (${activeHeroProduct.model})`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#1EBE5D] text-[#0B1626] text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-sm inline-flex items-center gap-1.5 transition"
                >
                  <MessageCircle className="w-4 h-4" /> Get Best Quote
                </a>
                <button
                  type="button"
                  onClick={() => addToCart(activeHeroProduct)}
                  className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-sm border border-[#FCD200] transition"
                >
                  Add to Cart
                </button>
              </div>

              {/* Slide Dots & Arrows */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                  }
                  className="p-1.5 rounded-sm border border-gray-300 hover:bg-gray-100"
                  aria-label="Previous Hero Slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setHeroSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === heroSlideIdx ? 'w-6 bg-[#0071E3]' : 'w-2 bg-gray-300'
                      }`}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length)}
                  className="p-1.5 rounded-sm border border-gray-300 hover:bg-gray-100"
                  aria-label="Next Hero Slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <a
              href={productDetailHref(activeHeroProduct)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-80 aspect-[4/3] bg-[#F8FAFC] border border-[#EAEDED] rounded-sm overflow-hidden shrink-0 block group"
            >
              <img
                src={activeHeroProduct.image}
                alt={activeHeroProduct.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </a>
          </div>
        </div>
      </section>

      <section id="categories" className="max-w-7xl mx-auto px-4 pt-8">
        <div className="bg-white border border-[#D5D9D9] rounded-sm p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {(
              products.filter((item: any) =>
                spotlightProductIds.includes(String(item.id ?? item.title ?? ''))
              ).length > 0
                ? products.filter((item: any) =>
                    spotlightProductIds.includes(String(item.id ?? item.title ?? ''))
                  )
                : products
            )
              .slice(0, 2)
              .map((product: any, idx: number) => (
                <div
                  key={String(product.id ?? product.title ?? idx)}
                  className="flex items-center justify-between gap-4 p-4 bg-white"
                >
                  <div className="space-y-3 max-w-[52%]">
                    <p className="text-sm font-medium text-[#0071e3]">
                      {product.category || 'Featured'}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-bold text-[#0f1111] leading-tight">
                      {product.title || product.name || 'Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="inline-block bg-[#0080ff] hover:bg-[#006ad4] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full"
                    >
                      BUY NOW
                    </button>
                  </div>

                  <div className="w-[46%] flex justify-center">
                    <img
                      src={product.image}
                      alt={product.title || product.name || 'Product'}
                      className="max-h-56 w-auto object-contain"
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
        </>
      )}

      {/* Main Catalog Section (List + Grid View + Full Specs Link) */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 pt-8">
        <div className="bg-white border border-[#D5D9D9] rounded-sm px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F1111]">
            {selectedCategory === 'All Categories'
                ? `spestore.com Catalog (${filteredProducts.length} Items)`
                : `${selectedCategory}${selectedSubCategory ? ` › ${selectedSubCategory}` : ''} (${filteredProducts.length} Items)`}
            </h2>
            <p className="text-[11px] text-[#565959]">
              Delivery Across India Only • Click any product title or photo to open full specifications &amp; reviews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#333333]">
            <div className="inline-flex border border-[#D5D9D9] rounded-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1.5 inline-flex items-center gap-1 font-bold ${
                  viewMode === 'list'
                    ? 'bg-[#071426] text-[#E5C16C]'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" /> Detailed List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1.5 inline-flex items-center gap-1 font-bold border-l border-[#D5D9D9] ${
                  viewMode === 'grid'
                    ? 'bg-[#071426] text-[#E5C16C]'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Grid View
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span>Show :</span>
              {[9, 12, 18, 24].map((num, idx) => (
                <React.Fragment key={num}>
                  <button
                    type="button"
                    onClick={() => setPageSize(num)}
                    className={
                      pageSize === num
                        ? 'text-[#0071E3] font-black underline'
                        : 'hover:text-[#0071E3]'
                    }
                  >
                    {num}
                  </button>
                  {idx < 3 && <span className="text-gray-400">/</span>}
                </React.Fragment>
              ))}
            </div>

            <select
              aria-label="Default sorting"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#D5D9D9] rounded-sm px-2.5 py-1.5 text-xs bg-white text-[#0F1111] font-semibold focus:outline-none"
            >
              <option value="default">Default sorting</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {viewMode === 'list' ? (
          <div className="space-y-4">
            {visibleProducts.map((product) => {
              const displayImg = activeCardThumb[product.id] || product.image;
              const specEntries = Object.entries(product.specs).slice(0, 5);
              const quoteWa = buildWhatsAppUrl(
                `Hello spestore.com (SP ENTERPRISES),\nI want Best Quote / Order for India delivery:\nProduct: ${product.title}\nModel: ${product.model}\nMOQ: ${product.moq}\nListed Price: ${formatPrice(
                  product.priceINR,
                  'INR'
                )} / ${product.unit || 'Piece'}`
              );

              return (
                <div
                  key={product.id}
                  className="bg-white border border-[#D5D9D9] rounded-sm p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 hover:shadow-md transition"
                >
                  <div className="lg:col-span-4 space-y-2.5">
                    <a
                      href={productDetailHref(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative aspect-[4/3] bg-[#F8FAFC] border border-gray-200 rounded-sm overflow-hidden block group"
                    >
                      <span className="absolute top-2.5 left-2.5 z-10 bg-[#0071E3] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                        -{product.discountPercent}%
                      </span>
                      <img
                        src={displayImg}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </a>

                    {product.gallery && product.gallery.length > 1 && (
                      <div className="flex items-center gap-1.5 overflow-x-auto">
                        {product.gallery.slice(0, 5).map((thumb, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setActiveCardThumb((prev) => ({ ...prev, [product.id]: thumb }))
                            }
                            className={`w-12 h-12 rounded-sm overflow-hidden border shrink-0 ${
                              displayImg === thumb
                                ? 'border-[#0071E3] ring-1 ring-[#0071E3]'
                                : 'border-gray-200'
                            }`}
                          >
                            <img src={thumb} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#0066CC] uppercase">
                        <span>{product.category}</span>
                        <span>•</span>
                        <span>Code / Model: {product.model}</span>
                      </div>

                      <a
                        href={productDetailHref(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base sm:text-lg font-extrabold text-[#0F172A] hover:text-[#0071E3] leading-snug mt-1 block"
                      >
                        {product.title}
                      </a>

                      <div className="mt-3 border border-gray-200 rounded-sm overflow-hidden text-xs">
                        <table className="w-full border-collapse">
                          <tbody className="divide-y divide-gray-200">
                            <tr className="bg-[#F8FAFC]">
                              <td className="px-3 py-1.5 font-bold text-gray-600 w-1/3">
                                Minimum Order Qty
                              </td>
                              <td className="px-3 py-1.5 font-semibold text-[#0F172A]">
                                {product.moq}
                              </td>
                            </tr>
                            {specEntries.map(([k, v]) => (
                              <tr key={k}>
                                <td className="px-3 py-1.5 font-bold text-gray-600 bg-[#F8FAFC] align-top">
                                  {k}
                                </td>
                                <td className="px-3 py-1.5 text-gray-800 line-clamp-2">
                                  {v.split('\n')[0]}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <p className="text-xs text-gray-600 line-clamp-2 mt-2.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
                      <a
                        href={productDetailHref(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0071E3] font-extrabold hover:underline inline-flex items-center gap-1"
                      >
                        View Full Details &amp; Specs <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      {role === 'SUPER_ADMIN' && (
                        <button
                          type="button"
                          onClick={() => openEditorForProduct(product, 'specs')}
                          className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] px-2.5 py-1 rounded-sm font-extrabold inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" /> Edit Product
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-3 lg:border-l lg:border-gray-200 lg:pl-5 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-xl font-black text-[#0F172A]">
                          {formatPrice(product.priceINR, 'INR')}
                        </span>
                        <span className="text-xs font-bold text-gray-600">
                          / {product.unit || 'Piece'}
                        </span>
                        <span className="text-xs text-gray-400 line-through">
                          {formatPrice(product.originalPriceINR, 'INR')}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Inc. All Taxes &amp; GST Input Credit
                      </p>

                      <div className="mt-3 p-2.5 bg-[#F8FAFC] border border-gray-200 rounded-sm space-y-1 text-[11px]">
                        <div className="font-extrabold text-[#071426] flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          spestore.com (SP ENTERPRISES)
                        </div>
                        <div className="text-gray-600 font-semibold">
                          {product.deliveryTime || product.importDays}
                        </div>
                        {product.warranty && (
                          <div className="text-gray-600">Warranty: {product.warranty}</div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <a
                        href={quoteWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 bg-[#00A699] hover:bg-[#008C82] text-white text-xs font-extrabold rounded-sm flex items-center justify-center gap-1.5 transition"
                      >
                        <MessageCircle className="w-4 h-4" /> Get Best Quote
                      </a>

                      <a
                        href={PHONE_TEL}
                        className="w-full py-2 px-3 bg-white hover:bg-gray-50 text-[#0F172A] border border-gray-300 text-xs font-extrabold rounded-sm flex items-center justify-center gap-1.5 transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#0071E3]" /> {PHONE_DISPLAY}
                      </a>

                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="w-full py-2 px-3 bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] border border-[#FCD200] text-xs font-extrabold uppercase rounded-sm transition"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-[#D5D9D9] rounded-sm p-4 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <a
                    href={productDetailHref(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative aspect-[4/3] bg-[#F7FAFA] border border-[#EAEDED] rounded-sm overflow-hidden mb-3 block group"
                  >
                    <span className="absolute top-2.5 left-2.5 z-10 bg-[#0071E3] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                      -{product.discountPercent}%
                    </span>
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </a>

                  <a
                    href={productDetailHref(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-sm text-[#0F1111] hover:text-[#0071E3] line-clamp-2 leading-snug block"
                  >
                    {product.title}
                  </a>

                  <p className="text-[11px] text-[#777777] line-clamp-1 mt-1">
                    {product.category} • Model: {product.model}
                  </p>

                  <div className="mt-2.5">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-xs text-[#777777] line-through">
                        {formatPrice(product.originalPriceINR, 'INR')}
                      </span>
                      <span className="text-base font-extrabold text-[#0071E3]">
                        {formatPrice(product.priceINR, 'INR')}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#565959] leading-tight mt-0.5">
                      (Inc. All Taxes And With GST Input Credit)
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="w-full py-2 px-3 text-xs font-extrabold uppercase tracking-wide bg-[#0071E3] hover:bg-[#005BB5] text-white rounded-sm transition"
                  >
                    Add to Cart
                  </button>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <a
                      href={productDetailHref(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0066CC] font-bold hover:underline inline-flex items-center gap-0.5"
                    >
                      Specs &amp; Info <ExternalLink className="w-3 h-3" />
                    </a>

                    {role === 'SUPER_ADMIN' && (
                      <button
                        type="button"
                        onClick={() => openEditorForProduct(product, 'basic')}
                        className="text-[#0F1111] bg-[#FFD814] hover:bg-[#F7CA00] px-2 py-0.5 rounded-sm font-bold inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Auto-Sliding Customer Reviews Section */}
      <section id="reviews" className="max-w-7xl mx-auto px-4 pt-8">
        <div className="bg-white border border-[#D5D9D9] rounded-sm p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                Customer Reviews — Trusted Across India
              </h2>
              <p className="text-xs text-gray-500">
                Auto-sliding verified buyer &amp; institutional feedback • Click any review to open product
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setReviewStartIdx(
                    (prev) => (prev - 1 + INITIAL_REVIEWS.length) % INITIAL_REVIEWS.length
                  )
                }
                className="p-1.5 rounded-full border border-gray-300 hover:bg-gray-100"
                aria-label="Previous Review"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setReviewStartIdx((prev) => (prev + 1) % INITIAL_REVIEWS.length)
                }
                className="p-1.5 rounded-full border border-gray-300 hover:bg-gray-100"
                aria-label="Next Review"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleReviews.map((rev) => (
              <a
                key={rev.id}
                href={`/products/${encodeURIComponent(rev.productSlug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-gray-200 rounded-xl p-4 bg-[#F8FAFC] hover:bg-blue-50/40 hover:border-[#0071E3] transition block space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-[#0F172A]">{rev.name}</span>
                  <span className="text-[11px] text-gray-500">{rev.date}</span>
                </div>
                <div className="flex items-center gap-1 text-[#FFB800]">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#FFB800]" />
                  ))}
                </div>
                <p className="text-xs text-gray-700 leading-relaxed line-clamp-3">
                  {rev.comment}
                </p>
                <div className="text-[11px] font-bold text-[#0071E3] pt-1 truncate">
                  Product: {rev.productTitle} →
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Two-Line Opposite-Direction Moving Brand Strip (Row 1 Left, Row 2 Right) */}
      <section className="max-w-7xl mx-auto px-4 pt-8 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#0F172A]">
            Brands &amp; Hardware Partners
          </h2>
          <span className="text-xs font-bold text-[#0071E3]">
            spestore.com • Delivery Across India Only
          </span>
        </div>

        <div className="bg-white border border-[#D5D9D9] rounded-sm p-4 space-y-3 overflow-hidden shadow-sm">
          {/* Row 1: Moves Left */}
          <div className="overflow-hidden whitespace-nowrap">
            <div className="inline-flex gap-3 animate-marquee-left hover:[animation-play-state:paused]">
              {[...BRAND_ROW_ONE, ...BRAND_ROW_ONE].map((brand, i) => (
                <button
                  key={`r1-${brand}-${i}`}
                  type="button"
                  onClick={() => {
                    setSearchQuery(brand);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 bg-[#F8FAFC] hover:bg-blue-50 border border-gray-200 hover:border-[#0071E3] rounded-lg text-xs sm:text-sm font-extrabold text-[#0F172A] shrink-0 transition"
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Moves Right */}
          <div className="overflow-hidden whitespace-nowrap">
            <div className="inline-flex gap-3 animate-marquee-right hover:[animation-play-state:paused]">
              {[...BRAND_ROW_TWO, ...BRAND_ROW_TWO].map((brand, i) => (
                <button
                  key={`r2-${brand}-${i}`}
                  type="button"
                  onClick={() => {
                    setSearchQuery(brand);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 bg-[#071426] hover:bg-[#15243B] border border-[#D7AF5A]/40 rounded-lg text-xs sm:text-sm font-extrabold text-[#E5C16C] shrink-0 transition"
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About & Contact */}
      <section id="about" className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white border border-[#D5D9D9] rounded-sm p-5 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm shadow-sm">
          <div>
            <h3 className="font-extrabold text-base text-[#0066CC] mb-1.5">
              About spestore.com (SP ENTERPRISES)
            </h3>
            <p className="text-[#565959] leading-relaxed">
              Delivery across India only for LiDAR sensors, AR/VR/MR headsets, EEG brainwear, 3D
              scanners, edge AI boards, and institutional POs with GST invoice support.
            </p>
          </div>
          <div id="contact">
            <h3 className="font-extrabold text-base text-[#0066CC] mb-1.5">
              Direct Order &amp; Institutional Desk
            </h3>
            <p className="font-bold text-[#0F1111]">Phone / WhatsApp: {PHONE_DISPLAY}</p>
            <p className="text-[#565959] mt-0.5">
              Delivery across India only • GST Invoice &amp; Input Credit available.
            </p>
          </div>
        </div>
      </section>
      {/* Featured Video & Partner Brand Grid */}
      <section className="bg-white text-[#0F1111] border-t border-gray-200 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Side: YouTube Video Embed */}
            <div className="lg:col-span-5">
              <div className="relative w-full aspect-video rounded-md overflow-hidden border border-gray-200 bg-black shadow-sm">
                <iframe
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/riUiisuUthg"
                  title="How to use your Mac with Apple Vision Pro | Apple Support"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Right Side: 3-Column Brand Grid */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 sm:grid-cols-3 border-t border-l border-gray-200">
                {[
                  { name: "tobii", style: "font-extrabold tracking-tight text-2xl text-black" },
                  { name: "StereoLabs*", style: "font-semibold text-lg text-black" },
                  { name: "ROKU", style: "font-black tracking-tight text-2xl text-[#6C1D8A]" },
                  { name: "robosense", style: "font-bold text-lg text-[#1F2937]" },
                  { name: "Pupil Labs", style: "font-semibold text-lg text-[#111827]" },
                  { name: "PICO", style: "font-black tracking-wider text-2xl text-black" },
                  { name: "OWL LABS", style: "font-black tracking-tight text-2xl text-[#111827]" },
                  { name: "OPENBCI", style: "font-bold tracking-wide text-lg text-[#1E3A8A]" },
                  { name: "NVIDIA", style: "font-extrabold tracking-tight text-xl text-[#76B900]" },
                  { name: "Meta", style: "font-bold text-xl text-[#0668E1]" },
                  { name: "LIVOX", style: "font-black tracking-widest text-xl text-black" },
                  { name: "GREAT SCOTT GADGETS", style: "font-black leading-tight text-sm text-[#16A34A] text-center" },
                  { name: "Google", style: "font-bold text-2xl text-[#4285F4]" },
                  { name: "CSM", style: "font-black tracking-wider text-xl text-[#2563EB]" },
                  { name: "AUMOVIO", style: "font-extrabold tracking-wide text-lg text-[#EA580C]" },
                ].map((brand) => (
                  <div
                    key={brand.name}
                    className="h-20 px-4 flex items-center justify-center border-r border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <span className={brand.style}>{brand.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-[#05080f] text-white border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* LEFT COLUMN: SP Crest Logo, Call/WhatsApp & Social Icons */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
               <img
                  src={siteContent.logoSrc}
                  alt="SP Enterprise's Logo"
                  ref={(el) => {
                    if (!el || el.dataset.done === "1") return;
                    const makeWhiteCrest = () => {
                      if (el.dataset.done === "1") return;
                      try {
                        const canvas = document.createElement("canvas");
                        canvas.width = el.naturalWidth || el.width;
                        canvas.height = el.naturalHeight || el.height;
                        if (!canvas.width || !canvas.height) return;
                        const ctx = canvas.getContext("2d");
                        if (!ctx) return;
                        ctx.drawImage(el, 0, 0);
                        const imgData = ctx.getImageData(
                          0,
                          0,
                          canvas.width,
                          canvas.height
                        );
                        const data = imgData.data;
                        for (let i = 0; i < data.length; i += 4) {
                          const r = data[i];
                          const g = data[i + 1];
                          const b = data[i + 2];
                          const a = data[i + 3];
                          if (a === 0) continue;

                          // Bright/white background pixels ko transparent kar dein
                          if (r > 215 && g > 215 && b > 215) {
                            data[i + 3] = 0;
                          } else {
                            // Crest / SP / wreath / crown ki lines ko crisp white kar dein
                            data[i] = 255;
                            data[i + 1] = 255;
                            data[i + 2] = 255;
                            data[i + 3] = 255;
                          }
                        }
                        ctx.putImageData(imgData, 0, 0);
                        el.dataset.done = "1";
                        el.src = canvas.toDataURL("image/png");
                      } catch {
                        // Ignore canvas CORS issues if external image
                      }
                    };
                    if (el.complete) makeWhiteCrest();
                    else el.addEventListener("load", makeWhiteCrest, { once: true });
                  }}
                 className="h-28 w-auto object-contain"
                />
              </div>

              <div className="space-y-2 text-sm text-gray-200 pt-1">
                <p className="flex items-center gap-2">
                  <span>📞</span>
                  <span>Call Us : {PHONE_DISPLAY}</span>
                </p>
                <div>
                  <a
                    href={buildWhatsAppUrl(
                      'Hello spestore.com, I want to place an order in India.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-[#0B1626] font-extrabold text-xs px-3.5 py-2 rounded transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp ({PHONE_DISPLAY})
                  </a>
                </div>
              </div>

              {/* Social Icons (Devi Store Style) */}
              <div className="flex items-center gap-4 pt-2 text-white">
                <a
                  href="#footer-facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveFooterDoc('about');
                  }}
                  aria-label="Facebook"
                  className="hover:text-[#1e88e5] transition-colors font-bold text-base"
                >
                  f
                </a>
                <a
                  href="#footer-x"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveFooterDoc('about');
                  }}
                  aria-label="X"
                  className="hover:text-[#1e88e5] transition-colors font-bold text-base"
                >
                  𝕏
                </a>
                <a
                  href="#footer-instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveFooterDoc('about');
                  }}
                  aria-label="Instagram"
                  className="hover:text-[#1e88e5] transition-colors"
                >
                  <svg
                    className="w-4 h-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5a4.25 4.25 0 0 0 4.25 4.25h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5a4.25 4.25 0 0 0-4.25-4.25h-8.5zm8.75 2.75a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* RIGHT 3 COLUMNS: COMPANY, INFORMATION, POLICY */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
              {/* COMPANY */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1e88e5] mb-4">
                  COMPANY
                </h4>
                <ul className="space-y-2.5 text-sm text-gray-200">
                  {[
                    { label: 'About Us', key: 'about' },
                    { label: 'Why us', key: 'why-us' },
                    { label: 'FAQS', key: 'faqs' },
                    { label: 'Reviews', key: 'reviews' },
                    { label: "Info To Vendor's/Brand", key: 'vendors' },
                  ].map((item) => (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => setActiveFooterDoc(item.key)}
                        className="hover:text-[#42a5f5] transition-colors text-left"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* INFORMATION */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1e88e5] mb-4">
                  INFORMATION
                </h4>
                <ul className="space-y-2.5 text-sm text-gray-200">
                  {[
                    { label: 'Login', tab: 'login' as const },
                    { label: 'Register', tab: 'register' as const },
                    { label: 'My Account', tab: 'profile' as const },
                    { label: 'Order History', tab: 'orders' as const },
                    { label: 'Addresses', tab: 'addresses' as const },
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountModalTab(item.tab);
                          setShowAccountModal(true);
                        }}
                        className="hover:text-[#42a5f5] transition-colors text-left"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* POLICY */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1e88e5] mb-4">
                  POLICY
                </h4>
                <ul className="space-y-2.5 text-sm text-gray-200">
                  {[
                    { label: 'Privacy Policy', key: 'privacy' },
                    { label: 'Shipping & Return', key: 'shipping-return' },
                    { label: 'Terms & Conditions', key: 'terms' },
                    { label: 'Refund and Return Policy', key: 'refund' },
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => setActiveFooterDoc(item.key)}
                        className="hover:text-[#42a5f5] transition-colors text-left"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* BOTTOM BAR: Copyright/Support Left + Payment Badges Right */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="text-xs text-gray-400 text-center lg:text-left space-y-1">
              <p>
                Based on{' '}
                <span className="text-[#1e88e5] font-semibold">
                  SP ENTERPRISES
                </span>{' '}
                2026 all rights reserved. — Delivery Across India Only.
              </p>
              <p>
                Support Email:{' '}
                <a
                  href="mailto:spenterprise2587support@gmail.com"
                  className="text-[#42a5f5] hover:underline"
                >
                  spenterprise2587support@gmail.com
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
              {[
                {
                  name: 'UPI',
                  node: (
                    <span className="font-black italic tracking-tight text-xs text-[#2e3192]">
                      UPI
                    </span>
                  ),
                },
                {
                  name: 'RuPay',
                  node: (
                    <span className="font-extrabold text-xs text-[#097939]">
                      RuPay
                    </span>
                  ),
                },
                {
                  name: 'Wallet',
                  node: (
                    <span className="font-bold text-[11px] text-[#1565c0]">
                      WALLET
                    </span>
                  ),
                },
                {
                  name: 'Net Banking',
                  node: (
                    <span className="font-bold text-[10px] text-[#111827] leading-none text-center">
                      NET
                      <br />
                      BANKING
                    </span>
                  ),
                },
                {
                  name: 'VISA',
                  node: (
                    <span className="font-black italic text-xs tracking-wider text-[#1a1f71]">
                      VISA
                    </span>
                  ),
                },
                {
                  name: 'Mastercard',
                  node: (
                    <span className="inline-flex items-center">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#eb001b] inline-block" />
                      <span className="w-3.5 h-3.5 rounded-full bg-[#f79e1b] -ml-1.5 inline-block opacity-90" />
                    </span>
                  ),
                },
                {
                  name: 'Maestro',
                  node: (
                    <span className="font-bold text-[10px] text-[#0099df]">
                      Maestro
                    </span>
                  ),
                },
                {
                  name: 'JCB',
                  node: (
                    <span className="font-extrabold text-xs text-[#007940]">
                      JCB
                    </span>
                  ),
                },
                {
                  name: 'DISCOVER',
                  node: (
                    <span className="font-extrabold text-[10px] tracking-tight text-[#ff6000]">
                      DISCOVER
                    </span>
                  ),
                },
                {
                  name: 'Diners Club',
                  node: (
                    <span className="font-bold text-[10px] text-[#004c97]">
                      Diners Club
                    </span>
                  ),
                },
                {
                  name: 'AMEX',
                  node: (
                    <span className="font-extrabold text-[10px] text-[#006fcf]">
                      AMEX
                    </span>
                  ),
                },
              ].map((badge) => (
                <div
                  key={badge.name}
                  title={badge.name}
                  className="bg-white rounded-[3px] h-7 min-w-[46px] px-2 flex items-center justify-center shadow-sm"
                >
                  {badge.node}
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
      {/* Working Modal for COMPANY & POLICY Links */}
      {activeFooterDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white text-[#0f1111] border border-gray-300 rounded-md max-w-xl w-full overflow-hidden shadow-2xl">
            <div className="bg-[#071426] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base uppercase tracking-wide text-[#E5C16C]">
                SP ENTERPRISES — {activeFooterDoc.replace(/-/g, ' ')}
              </h3>
              <button
                type="button"
                onClick={() => setActiveFooterDoc(null)}
                className="text-white/80 hover:text-white text-sm font-bold px-2 py-0.5 rounded"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm leading-relaxed max-h-[70vh] overflow-y-auto">
              {activeFooterDoc === 'about' && (
                <p>
                  <strong>SP ENTERPRISES</strong> supplies precision sensors, spatial computing hardware, edge AI development kits, and industrial solutions across India with GST billing and institutional PO fulfillment.
                </p>
              )}
              {activeFooterDoc === 'why-us' && (
                <p>
                  Genuine sourced hardware, pan-India dispatch, dedicated technical &amp; institutional support, and transparent GST invoicing for labs, enterprises, and creators.
                </p>
              )}
              {activeFooterDoc === 'faqs' && (
                <div className="space-y-2">
                  <p>
                    <strong>Q: Do you provide GST invoices?</strong> Yes, valid GST invoices are provided on eligible orders.
                  </p>
                  <p>
                    <strong>Q: How do I contact support?</strong> Email{' '}
                    <strong>spenterprise2587support@gmail.com</strong> or reach out via our support desk.
                  </p>
                </div>
              )}
              {activeFooterDoc === 'reviews' && (
                <p>
                  Trusted by engineering teams, labs, and buyers across India for reliable fulfillment and product authenticity.
                </p>
              )}
              {activeFooterDoc === 'vendors' && (
                <p>
                  Manufacturers, OEMs, and authorized distributors can contact{' '}
                  <strong>spenterprise2587support@gmail.com</strong> for vendor onboarding and catalog partnerships.
                </p>
              )}
              {activeFooterDoc === 'privacy' && (
                <p>
                  We respect your privacy and collect only order, shipping, and support details required to fulfill your requests and communications.
                </p>
              )}
              {activeFooterDoc === 'shipping-return' && (
                <p>
                  Orders are dispatched across India with tracking. Return or replacement eligibility depends on product category, seal integrity, and inspection guidelines.
                </p>
              )}
              {activeFooterDoc === 'terms' && (
                <p>
                  All listings, pricing, availability, and specifications on SP ENTERPRISES are subject to verification, stock status, and applicable Indian laws.
                </p>
              )}
              {activeFooterDoc === 'refund' && (
                <p>
                  Approved refunds are processed back to the original payment method after item verification within standard banking timelines.
                </p>
              )}
            </div>
            <div className="bg-gray-100 px-5 py-3 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveFooterDoc(null)}
                className="bg-[#071426] hover:bg-[#152c4e] text-white text-xs font-bold uppercase px-4 py-2 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Working Modal for INFORMATION Links (Login / Register / My Account / Order History / Addresses) */}
      {showAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white text-[#0f1111] border border-gray-300 rounded-md max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="bg-[#071426] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-[#E5C16C]">
                SP ENTERPRISES Account
              </h3>
              <button
                type="button"
                onClick={() => setShowAccountModal(false)}
                className="text-white/80 hover:text-white text-sm font-bold px-2 py-0.5 rounded"
              >
                ✕
              </button>
            </div>

            <div className="flex border-b border-gray-200 text-xs font-bold overflow-x-auto bg-gray-50">
              {(
                [
                  { id: 'login', label: 'Login' },
                  { id: 'register', label: 'Register' },
                  { id: 'profile', label: 'My Account' },
                  { id: 'orders', label: 'Order History' },
                  { id: 'addresses', label: 'Addresses' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAccountModalTab(t.id)}
                  className={`px-3.5 py-2.5 whitespace-nowrap border-b-2 ${
                    accountModalTab === t.id
                      ? 'border-[#0080ff] text-[#0080ff] bg-white'
                      : 'border-transparent text-gray-600 hover:text-black'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 space-y-3 text-sm">
              {accountModalTab === 'login' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAccountModalTab('profile');
                  }}
                  className="space-y-3"
                >
                  <input
                    type="email"
                    required
                    placeholder="Email or mobile number"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#0080ff] hover:bg-[#006ad4] text-white font-bold text-xs uppercase py-2.5 rounded"
                  >
                    Sign In
                  </button>
                </form>
              )}

              {accountModalTab === 'register' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAccountModalTab('profile');
                  }}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Full Name / Organization"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#0080ff] hover:bg-[#006ad4] text-white font-bold text-xs uppercase py-2.5 rounded"
                  >
                    Create Account
                  </button>
                </form>
              )}

              {accountModalTab === 'profile' && (
                <div className="space-y-1.5 text-gray-700">
                  <p className="font-bold text-[#0f1111]">SP ENTERPRISES Customer</p>
                  <p>Support Desk: spenterprise2587support@gmail.com</p>
                  <p>Delivery Coverage: Pan-India</p>
                </div>
              )}

              {accountModalTab === 'orders' && (
                <p className="text-gray-600">
                  No recent orders found in this session. For PO status or order assistance, contact{' '}
                  <strong>spenterprise2587support@gmail.com</strong>.
                </p>
              )}

              {accountModalTab === 'addresses' && (
                <p className="text-gray-600">
                  Default shipping region: India. You can update delivery and GST billing details during checkout or support request.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="bg-white border border-gray-300 rounded-md max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="bg-[#071426] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-[#E5C16C] truncate pr-3">
                Quick View — {quickViewProduct.title}
              </span>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="p-1 hover:bg-[#15243B] rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-5">
              <div className="sm:col-span-5 aspect-[4/3] bg-[#F8FAFC] border border-gray-200 rounded-sm overflow-hidden">
                <img
                  src={quickViewProduct.image}
                  alt={quickViewProduct.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <div className="text-[11px] font-bold text-[#0071E3] uppercase">
                  {quickViewProduct.category} • Model: {quickViewProduct.model}
                </div>
                <h3 className="text-lg font-extrabold text-[#0F172A]">{quickViewProduct.title}</h3>
                <div className="text-xl font-black text-[#0071E3]">
                  {formatPrice(quickViewProduct.priceINR, 'INR')}{' '}
                  <span className="text-xs font-normal text-gray-500">(Incl. GST)</span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed line-clamp-4">
                  {quickViewProduct.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] text-xs font-extrabold px-4 py-2 rounded-sm"
                  >
                    Add to Cart
                  </button>
                  <a
                    href={productDetailHref(quickViewProduct)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#0071E3] hover:bg-[#005BB5] text-white text-xs font-extrabold px-4 py-2 rounded-sm inline-flex items-center gap-1"
                  >
                    Open Full Page <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
          <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
            <div className="bg-[#071426] text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#E5C16C]" />
                <h3 className="font-extrabold text-base">
                  Your Cart ({totalCartItems} {totalCartItems === 1 ? 'Item' : 'Items'})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1 rounded hover:bg-[#15243B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7FAFA]">
              {cart.length === 0 ? (
                <div className="text-center py-14 space-y-2">
                  <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-sm font-bold">Aapka cart abhi khaali hai</p>
                </div>
              ) : (
                cart.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="bg-white border border-[#D5D9D9] rounded-sm p-3 flex gap-3"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-16 h-16 object-cover rounded-sm border border-[#EAEDED] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <a
                        href={productDetailHref(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-[#0F1111] hover:text-[#0071E3] line-clamp-2"
                      >
                        {product.title}
                      </a>
                      <p className="text-sm font-extrabold text-[#0F1111] mt-1">
                        {formatPrice(product.priceINR * qty, 'INR')}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center border border-[#D5D9D9] rounded-sm bg-[#F0F2F2]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            className="p-1 hover:bg-[#E3E6E6]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            className="p-1 hover:bg-[#E3E6E6]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="text-rose-600 hover:text-rose-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[#D5D9D9] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-sm font-extrabold">
                <span>Estimated Total:</span>
                <span className="text-lg text-[#0071E3]">
                  {formatPrice(totalCartValue, 'INR')}
                </span>
              </div>
              <a
                href={buildWhatsAppUrl(cartWhatsAppMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-[#0B1626] font-extrabold text-xs sm:text-sm rounded-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Order on WhatsApp ({PHONE_DISPLAY})
              </a>
              <a
                href={PHONE_TEL}
                className="w-full py-2.5 px-4 bg-[#071426] hover:bg-[#15243B] text-white font-bold text-xs sm:text-sm rounded-sm flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-[#E5C16C]" /> Direct Call ({PHONE_DISPLAY})
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Super Admin Catalog Studio */}
      {isAuthModalOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${
            role === 'SUPER_ADMIN'
              ? 'items-stretch justify-stretch bg-white p-0'
              : 'items-center justify-center bg-black/65 p-4'
          }`}
        >
          <div
            className={`bg-white flex flex-col overflow-hidden ${
              role === 'SUPER_ADMIN'
                ? 'w-full h-full rounded-none'
                : 'w-full max-w-2xl border border-[#D5D9D9] rounded-md shadow-2xl max-h-[92vh]'
            }`}
          >
            <div className="bg-[#071426] text-white px-5 py-3.5 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-5 h-5 text-[#E5C16C]" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">
                    {role === 'SUPER_ADMIN'
                      ? 'spestore.com — Catalog Management Studio'
                      : role === 'SELLER'
                      ? 'spestore.com — Seller Portal'
                      : 'spestore.com — Login / Register'}
                  </h3>
                  {role === 'SUPER_ADMIN' && (
                    <p className="text-[11px] text-[#8EC5FF]">
                      {activeAccountEmail} • Alert Phone: {PHONE_DISPLAY}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {role !== 'NONE' && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-sm inline-flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Logout
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(false)}
                  className="bg-[#16263E] hover:bg-[#223859] text-white text-xs font-bold px-3 py-1.5 rounded-sm inline-flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> Close
                </button>
              </div>
            </div>

            {role === 'SUPER_ADMIN' && (
              <div className="bg-[#F1F5F9] border-b border-gray-300 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditorTab('basic')}
                    className={`px-3.5 py-2 rounded-sm text-xs font-extrabold inline-flex items-center gap-1.5 transition ${
                      editorTab === 'basic'
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-white text-[#0F1111] border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <IndianRupee className="w-3.5 h-3.5" /> Basic Details &amp; Media
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab('specs')}
                    className={`px-3.5 py-2 rounded-sm text-xs font-extrabold inline-flex items-center gap-1.5 transition ${
                      editorTab === 'specs'
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-white text-[#0F1111] border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" /> Specification / Additional Details
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab('create')}
                    className={`px-3.5 py-2 rounded-sm text-xs font-extrabold inline-flex items-center gap-1.5 transition ${
                      editorTab === 'create'
                        ? 'bg-[#00A699] text-white'
                        : 'bg-[#FFD814] text-[#0F1111] border border-[#FCD200] hover:bg-[#F7CA00]'
                    }`}
                  >
                    <PackagePlus className="w-3.5 h-3.5" /> + Add Product
                  </button>
                {role === 'SUPER_ADMIN' && (
        <button
          type="button"
          onClick={() => setIsSiteEditorOpen(true)}
          className="px-3.5 py-2 rounded-sm text-xs font-extrabold inline-flex items-center gap-1.5 bg-[#0066CC] hover:bg-[#0052A3] text-white"
        >
          Site Control
        </button>
      )}
                </div>

                {currentEditingProduct && editorTab !== 'create' && (
                  <a
                    href={productDetailHref(currentEditingProduct)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#0071E3] hover:underline inline-flex items-center gap-1"
                  >
                    View Product Page <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            <div className="p-5 overflow-y-auto flex-1">
              {role === 'NONE' ? (
                <div className="space-y-4">
                  <form onSubmit={handleLoginSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">Email</label>
<input
  type="email"
  autoComplete="off"
  required
  value={loginEmail}
  onChange={(e) => setLoginEmail(e.target.value)}
  placeholder="Enter email"
  className="w-full px-3 py-2 text-sm border border-[#D5D9D9] rounded-sm"
/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        placeholder="Enter password"
                        className="w-full px-3 py-2 text-sm border border-[#D5D9D9] rounded-sm"
                      />
                    </div>

                    {loginError && (
        <div className="mt-2 space-y-1.5">
          <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-sm px-2.5 py-1.5">
            {loginError}
          </p>
          <button
            type="button"
            onClick={() => {
              setResetEmail(loginEmail || OWNER_EMAIL);
              setResetMessage('');
              setForgotOpen((prev) => !prev);
            }}
            className="text-xs underline text-amber-300 hover:text-amber-200"
          >
            Forgot Password
          </button>
        </div>
      )}
       {forgotOpen && (
  <div className="mt-2 space-y-2 rounded border border-neutral-700 bg-neutral-900 p-3">
    <div className="flex gap-2">
      <input
        type="email"
        value={resetEmail}
        onChange={(e) => setResetEmail(e.target.value)}
        placeholder="Enter account email"
        className="w-full rounded border border-neutral-700 bg-black px-2.5 py-1.5 text-xs text-white"
      />
      <button
        type="button"
        onClick={handleSendResetOtp}
        disabled={resetOtpSending}
        className="shrink-0 rounded bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
      >
        {resetOtpSending ? 'Sending...' : 'Send OTP'}
      </button>
    </div>

    <div className="flex gap-2">
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={resetOtp}
        onChange={(e) => setResetOtp(e.target.value)}
        placeholder="Enter 6-digit OTP"
        className="w-full rounded border border-neutral-700 bg-black px-2.5 py-1.5 text-xs text-white"
      />
      <button
        type="button"
        onClick={handleVerifyResetOtp}
        disabled={resetOtpVerifying || !resetOtpToken}
        className="shrink-0 rounded bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
      >
        {resetOtpVerifying ? 'Verifying...' : 'Verify OTP'}
      </button>
    </div>
  </div>
)}
      {resetMessage && (
        <p className="mt-2 text-xs text-emerald-400">{resetMessage}</p>
      )}

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#0071E3] hover:bg-[#005BB5] text-white font-bold text-sm rounded-sm"
                    >
                      Sign In
                    </button>
                  </form>
                  
                  {forgotOpen && (
        <div className="mt-3 p-3 rounded border border-white/15 bg-black/80 space-y-2">
          <input
            type="email"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-2.5 py-1.5 text-xs bg-black border border-white/20 rounded text-white"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Naya password likhein"
            className="w-full px-2.5 py-1.5 text-xs bg-black border border-white/20 rounded text-white"
          />
          <button
            type="button"
            onClick={handleForgotPasswordSubmit}
            className="w-full py-1.5 text-xs font-medium bg-white text-black rounded"
          >
            Save New Password & Login
          </button>
        </div>
      )}
                </div>
              ) : role === 'SELLER' ? (
                <div className="space-y-4">
                  <form onSubmit={handleSellerSubmitProposal} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">Company Name</label>
                      <input
                        type="text"
                        value={sellerCompany}
                        onChange={(e) => setSellerCompany(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#D5D9D9] rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Product Name &amp; Model *</label>
                      <input
                        type="text"
                        required
                        value={sellerProductTitle}
                        onChange={(e) => setSellerProductTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#D5D9D9] rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Price (INR)</label>
                      <input
                        type="number"
                        value={sellerPrice}
                        onChange={(e) => setSellerPrice(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#D5D9D9] rounded-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#25D366] text-[#0B1626] font-extrabold text-sm rounded-sm"
                    >
                      Submit Listing Request
                    </button>
                  </form>
                </div>
              ) : (
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-3 bg-[#F8FAFC] border border-gray-200 rounded-sm p-4 space-y-3">
                    <div className="font-extrabold text-xs uppercase text-[#0071E3]">
                      All Products ({products.length})
                    </div>
                    <div className="space-y-1.5 max-h-[68vh] overflow-y-auto pr-1">
                      {products.map((item) => {
                        const isSelected = item.id === editingProductId && editorTab !== 'create';
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2 p-2 rounded-sm border text-xs ${
                              isSelected
                                ? 'bg-blue-50 border-[#0071E3] font-bold'
                                : 'bg-white border-gray-200'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => loadProductIntoEditor(item, editorTab)}
                              className="flex items-center gap-2 text-left truncate flex-1"
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-9 h-9 rounded-sm object-cover border border-gray-200 shrink-0"
                              />
                              <div className="truncate">
                                <div className="truncate">{item.title}</div>
                                <div className="text-[11px] text-[#0071E3] font-extrabold">
                                  {formatPrice(item.priceINR, 'INR')} / {item.unit || 'Piece'}
                                </div>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(item.id)}
                              className="text-rose-600 hover:underline text-[11px] font-bold shrink-0"
                            >
                              Del
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-6 space-y-5">
                    {editorTab === 'create' ? (
                      <form
                        onSubmit={handleCreateNewProduct}
                        className="bg-[#F8FAFC] border border-gray-200 rounded-sm p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                          <h4 className="text-base font-extrabold text-[#0F1111]">
                            Add Product / Service
                          </h4>
                          <span className="text-[11px] font-bold text-[#00A699]">
                            Photos: {activePhotosCount}/{MAX_PHOTOS}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                          <div className="lg:col-span-4 bg-white border border-gray-200 rounded-sm p-3 space-y-2.5">
                            <div className="aspect-square bg-[#F8FAFC] border border-gray-200 rounded-sm overflow-hidden flex items-center justify-center">
                              {newMainImage ? (
                                <img
                                  src={newMainImage}
                                  alt="Preview"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-center p-2 text-gray-500">
                                  <ImageIcon className="w-7 h-7 mx-auto mb-1 text-[#00A699]" />
                                  <span className="text-[11px] font-bold block">Add Photo</span>
                                </div>
                              )}
                            </div>

                            <label className="w-full py-1.5 px-2 bg-[#00A699] hover:bg-[#008C82] text-white text-xs font-extrabold rounded-sm flex items-center justify-center gap-1 cursor-pointer">
                              <Upload className="w-3.5 h-3.5" /> Upload Photos
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) =>
                                  handleUploadFiles(
                                    e.target.files,
                                    activePhotosCount,
                                    MAX_PHOTOS,
                                    (urls) => {
                                      if (!newMainImage && urls[0]) setNewMainImage(urls[0]);
                                      setNewGalleryList((prev) => [...prev, ...urls]);
                                    }
                                  )
                                }
                              />
                            </label>

                            <input
                              type="url"
                              value={newMainImage}
                              onChange={(e) => setNewMainImage(e.target.value)}
                              placeholder="Or paste photo URL..."
                              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-sm"
                            />

                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                              <label className="py-1.5 px-2 border border-gray-300 rounded-sm text-[11px] font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-1 cursor-pointer">
                                <Video className="w-3.5 h-3.5 text-[#0071E3]" /> + Video
                                <input
                                  type="file"
                                  accept="video/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleUploadFiles(e.target.files, newVideosList.length, 5, (urls) =>
                                      setNewVideosList((prev) => [...prev, ...urls])
                                    )
                                  }
                                />
                              </label>
                              <label className="py-1.5 px-2 border border-gray-300 rounded-sm text-[11px] font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-1 cursor-pointer">
                                <FileText className="w-3.5 h-3.5 text-rose-600" /> + PDF
                                <input
                                  type="file"
                                  accept=".pdf,application/pdf"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) {
                                      setNewBrochureName(f.name);
                                      showToast(`Brochure attached: ${f.name}`);
                                    }
                                  }}
                                />
                              </label>
                            </div>

                            {newBrochureName && (
                              <div className="text-[10px] font-bold text-[#0071E3] truncate">
                                PDF: {newBrochureName}
                              </div>
                            )}
                          </div>

                          <div className="lg:col-span-8 space-y-3">
                            <div>
                              <label className="block text-xs font-bold mb-1">
                                Product/Service Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                placeholder="e.g. bHaptics TactGlove DK3 - Haptic Gloves"
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                              />
                            </div>

                            <div className="grid grid-cols-12 gap-2 items-end">
                              <div className="col-span-7">
                                <label className="block text-xs font-bold mb-1">Price (₹) *</label>
                                <input
                                  type="number"
                                  required
                                  min={1}
                                  value={newPrice}
                                  onChange={(e) => setNewPrice(e.target.value)}
                                  placeholder="Enter Price"
                                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                                />
                              </div>
                              <div className="col-span-5">
                                <label className="block text-xs font-bold mb-1">- per - Unit</label>
                                <input
                                  type="text"
                                  value={newUnit}
                                  onChange={(e) => setNewUnit(e.target.value)}
                                  placeholder="Piece / Unit / Pair"
                                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="block text-xs font-bold mb-1">Category</label>
                                <select
                                  value={newCategory}
                                  onChange={(e) => setNewCategory(e.target.value)}
                                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-sm bg-white"
                                >
                                  {SPE_CATEGORIES.filter((c) => c !== 'All Categories').map((cat) => (
                                    <option key={cat} value={cat}>
                                      {cat}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-bold mb-1">
                                  Product/Service Code
                                </label>
                                <input
                                  type="text"
                                  value={newModel}
                                  onChange={(e) => setNewModel(e.target.value)}
                                  placeholder="e.g. BHTG08M1D"
                                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-sm bg-white"
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex items-center justify-between text-xs font-bold mb-1">
                                <span>Product/Service Description</span>
                                <span className="text-[11px] text-gray-500">
                                  {newDescription.length}/4000 chars
                                </span>
                              </div>
                              <textarea
                                rows={4}
                                maxLength={4000}
                                value={newDescription}
                                onChange={(e) => setNewDescription(e.target.value)}
                                placeholder="Uses, Details, Benefits, compatibility, etc..."
                                className="w-full px-3 py-2 text-xs border border-gray-300 rounded-sm bg-white"
                              />
                            </div>  
                            <div className="mt-2 space-y-2 border border-gray-200 rounded-sm p-2.5 bg-gray-50">
  <div className="flex flex-wrap gap-2">
    <button
      type="button"
      onClick={() =>
        setNewDescBlocks((prev) => [
          ...prev,
          { id: `txt-${Date.now()}-${prev.length}`, type: 'text', content: '' },
        ])
      }
      className="px-2.5 py-1 text-xs font-semibold bg-black text-white rounded-sm"
    >
      + Add Text Block
    </button>
    <button
      type="button"
      onClick={() =>
        setNewDescBlocks((prev) => [
          ...prev,
          { id: `img-${Date.now()}-${prev.length}`, type: 'image', content: '', caption: '' },
        ])
      }
      className="px-2.5 py-1 text-xs font-semibold bg-[#0066CC] text-white rounded-sm"
    >
      + Add Photo Block
    </button>
  </div>

  {newDescBlocks.map((block, idx) => (
    <div key={block.id} className="p-2 bg-white border border-gray-200 rounded-sm space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-bold text-gray-600">
        <span>{block.type === 'text' ? `Text Block #${idx + 1}` : `Photo Block #${idx + 1}`}</span>
        <button
          type="button"
          onClick={() => setNewDescBlocks((prev) => prev.filter((b) => b.id !== block.id))}
          className="text-red-600"
        >
          Remove
        </button>
      </div>

      {block.type === 'text' ? (
        <textarea
          rows={3}
          value={block.content}
          onChange={(e) =>
            setNewDescBlocks((prev) =>
              prev.map((b) => (b.id === block.id ? { ...b, content: e.target.value } : b))
            )
          }
          placeholder="Yahan alag text likhein..."
          className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
        />
      ) : (
        <div className="space-y-1.5">
          <input
            type="text"
            value={block.content}
            onChange={(e) =>
              setNewDescBlocks((prev) =>
                prev.map((b) => (b.id === block.id ? { ...b, content: e.target.value } : b))
              )
            }
            placeholder="Photo URL ya upload link paste karein..."
            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
          />
          <input
            type="text"
            value={block.caption || ''}
            onChange={(e) =>
              setNewDescBlocks((prev) =>
                prev.map((b) => (b.id === block.id ? { ...b, caption: e.target.value } : b))
              )
            }
            placeholder="Optional caption..."
            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
          />
        </div>
      )}
    </div>
  ))}
</div>
                          </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-sm p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#0F1111]">
                              Specifications &amp; Additional Details
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setNewSpecRows((prev) => [
                                  ...prev,
                                  { id: `ns-${Date.now()}`, key: '', value: '' },
                                ])
                              }
                              className="text-xs font-bold bg-[#0071E3] text-white px-2.5 py-1 rounded-sm inline-flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add Attribute
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            {newSpecRows.map((row) => (
                              <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                                <input
                                  type="text"
                                  value={row.key}
                                  onChange={(e) =>
                                    setNewSpecRows((prev) =>
                                      prev.map((r) =>
                                        r.id === row.id ? { ...r, key: e.target.value } : r
                                      )
                                    )
                                  }
                                  placeholder="Attribute (e.g. Application)"
                                  className="col-span-5 px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm font-semibold"
                                />
                                <input
                                  type="text"
                                  value={row.value}
                                  onChange={(e) =>
                                    setNewSpecRows((prev) =>
                                      prev.map((r) =>
                                        r.id === row.id ? { ...r, value: e.target.value } : r
                                      )
                                    )
                                  }
                                  placeholder="Value"
                                  className="col-span-6 px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setNewSpecRows((prev) => prev.filter((r) => r.id !== row.id))
                                  }
                                  className="col-span-1 text-rose-600 flex justify-center"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="submit"
                            className="py-2.5 px-5 bg-[#00A699] hover:bg-[#008C82] text-white font-extrabold text-xs sm:text-sm rounded-sm inline-flex items-center gap-1.5"
                          >
                            <span>Save and Continue</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </form>
                    ) : (
                      <form
                        onSubmit={handleSaveEditedProduct}
                        className="bg-[#F8FAFC] border border-gray-200 rounded-sm p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                          <div>
                            <span className="text-[11px] font-extrabold uppercase text-[#0071E3]">
                              {currentEditingProduct?.title}
                            </span>
                            <h4 className="text-base font-extrabold text-[#0F1111]">
                              {editorTab === 'basic'
                                ? 'Basic Details & Photos / Videos'
                                : 'Specification / Additional Details'}
                            </h4>
                          </div>
                          <span className="text-[11px] font-bold text-[#00A699]">
                            Photos: {activePhotosCount}/{MAX_PHOTOS}
                          </span>
                        </div>

                        {editorTab === 'basic' ? (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <div className="lg:col-span-4 bg-white border border-gray-200 rounded-sm p-3 space-y-2.5">
                              <div className="aspect-square bg-[#F8FAFC] border border-gray-200 rounded-sm overflow-hidden flex items-center justify-center">
                                {formImage ? (
                                  <img
                                    src={formImage}
                                    alt="Cover"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="text-center p-2 text-gray-500">
                                    <ImageIcon className="w-7 h-7 mx-auto mb-1 text-[#00A699]" />
                                    <span className="text-[11px] font-bold block">Add Photo</span>
                                  </div>
                                )}
                              </div>

                              <label className="w-full py-1.5 px-2 bg-[#00A699] hover:bg-[#008C82] text-white text-xs font-extrabold rounded-sm flex items-center justify-center gap-1 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" /> Upload Photos
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  className="hidden"
                                  onChange={(e) =>
                                    handleUploadFiles(
                                      e.target.files,
                                      activePhotosCount,
                                      MAX_PHOTOS,
                                      (urls) => {
                                        if (!formImage && urls[0]) setFormImage(urls[0]);
                                        setFormGalleryList((prev) =>
                                          [...prev, ...urls].slice(0, MAX_PHOTOS)
                                        );
                                      }
                                    )
                                  }
                                />
                              </label>

                              <input
                                type="url"
                                value={formImage}
                                onChange={(e) => setFormImage(e.target.value)}
                                placeholder="Main image URL..."
                                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-sm"
                              />

                              <div className="flex gap-1.5">
                                <input
                                  type="url"
                                  value={formGalleryUrlInput}
                                  onChange={(e) => setFormGalleryUrlInput(e.target.value)}
                                  placeholder="Gallery photo URL..."
                                  className="flex-1 px-2 py-1 text-[11px] border border-gray-300 rounded-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!formGalleryUrlInput.trim()) return;
                                    setFormGalleryList((prev) =>
                                      [...prev, formGalleryUrlInput.trim()].slice(0, MAX_PHOTOS)
                                    );
                                    setFormGalleryUrlInput('');
                                  }}
                                  className="px-2 py-1 bg-[#071426] text-white text-[11px] font-bold rounded-sm"
                                >
                                  Add
                                </button>
                              </div>

                              {formGalleryList.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {formGalleryList.slice(0, 6).map((gUrl, idx) => (
                                    <div
                                      key={idx}
                                      className="relative w-10 h-10 border border-gray-300 rounded-sm overflow-hidden"
                                    >
                                      <img src={gUrl} alt="" className="w-full h-full object-cover" />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setFormGalleryList((prev) =>
                                            prev.filter((_, i) => i !== idx)
                                          )
                                        }
                                        className="absolute top-0 right-0 bg-rose-600 text-white text-[9px] leading-none px-1"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="grid grid-cols-2 gap-1.5 pt-1">
                                <label className="py-1.5 px-2 border border-gray-300 rounded-sm text-[11px] font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-1 cursor-pointer">
                                  <Video className="w-3.5 h-3.5 text-[#0071E3]" /> + Video
                                  <input
                                    type="file"
                                    accept="video/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleUploadFiles(
                                        e.target.files,
                                        formVideosList.length,
                                        5,
                                        (urls) => setFormVideosList((prev) => [...prev, ...urls])
                                      )
                                    }
                                  />
                                </label>
                                <label className="py-1.5 px-2 border border-gray-300 rounded-sm text-[11px] font-bold text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-1 cursor-pointer">
                                  <FileText className="w-3.5 h-3.5 text-rose-600" /> + PDF
                                  <input
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) {
                                        setFormBrochureName(f.name);
                                        showToast(`Brochure attached: ${f.name}`);
                                      }
                                    }}
                                  />
                                </label>
                              </div>

                              <div className="flex gap-1.5">
                                <input
                                  type="url"
                                  value={formVideoUrlInput}
                                  onChange={(e) => setFormVideoUrlInput(e.target.value)}
                                  placeholder="YouTube / MP4 link..."
                                  className="flex-1 px-2 py-1 text-[11px] border border-gray-300 rounded-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!formVideoUrlInput.trim()) return;
                                    setFormVideosList((prev) => [...prev, formVideoUrlInput.trim()]);
                                    setFormVideoUrlInput('');
                                  }}
                                  className="px-2 py-1 bg-[#071426] text-white text-[11px] font-bold rounded-sm"
                                >
                                  Add
                                </button>
                              </div>

                              {formBrochureName && (
                                <div className="text-[10px] font-bold text-[#0071E3] truncate">
                                  PDF: {formBrochureName}
                                </div>
                              )}
                            </div>

                            <div className="lg:col-span-8 space-y-3">
                              <div>
                                <label className="block text-xs font-bold mb-1">
                                  Product/Service Name
                                </label>
                                <input
                                  type="text"
                                  value={formTitle}
                                  onChange={(e) => setFormTitle(e.target.value)}
                                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                                />
                              </div>

                              <div className="grid grid-cols-12 gap-2 items-end">
                                <div className="col-span-5">
                                  <label className="block text-xs font-bold mb-1">Price (₹)</label>
                                  <input
                                    type="number"
                                    min={1}
                                    value={formPrice}
                                    onChange={(e) => setFormPrice(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="block text-xs font-bold mb-1">Unit</label>
                                  <input
                                    type="text"
                                    value={formUnit}
                                    onChange={(e) => setFormUnit(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                                  />
                                </div>
                                <div className="col-span-4">
                                  <label className="block text-xs font-bold mb-1">MRP (₹)</label>
                                  <input
                                    type="number"
                                    min={1}
                                    value={formOriginalPrice}
                                    onChange={(e) => setFormOriginalPrice(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-white"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-xs font-bold mb-1">Category</label>
                                  <select
                                    value={formCategory}
                                    onChange={(e) => setFormCategory(e.target.value)}
                                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-sm bg-white"
                                  >
                                    {SPE_CATEGORIES.filter((c) => c !== 'All Categories').map((cat) => (
                                      <option key={cat} value={cat}>
                                        {cat}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-bold mb-1">
                                    Model / Code
                                  </label>
                                  <input
                                    type="text"
                                    value={formModel}
                                    onChange={(e) => setFormModel(e.target.value)}
                                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-sm bg-white"
                                  />
                                </div>
                              </div>
                                
                              <div>
                                <div className="flex items-center justify-between text-xs font-bold mb-1">
                                  <span>Product/Service Description</span>
                                  <span className="text-[11px] text-gray-500">
                                    {formDescription.length}/4000 chars
                                  </span>
                                </div>
                                <textarea
                                  rows={4}
                                  maxLength={4000}
                                  value={formDescription}
                                  onChange={(e) => setFormDescription(e.target.value)}
                                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-sm bg-white"
                                />
                              </div>
                              <div className="mt-2 space-y-2 border border-gray-200 rounded-sm p-2.5 bg-gray-50">
  <div className="flex flex-wrap gap-2">
    <button
      type="button"
      onClick={() =>
        setFormDescBlocks((prev) => [
          ...prev,
          { id: `txt-${Date.now()}-${prev.length}`, type: 'text', content: '' },
        ])
      }
      className="px-2.5 py-1 text-xs font-semibold bg-black text-white rounded-sm"
    >
      + Add Text Block
    </button>
    <button
      type="button"
      onClick={() =>
        setFormDescBlocks((prev) => [
          ...prev,
          { id: `img-${Date.now()}-${prev.length}`, type: 'image', content: '', caption: '' },
        ])
      }
      className="px-2.5 py-1 text-xs font-semibold bg-[#0066CC] text-white rounded-sm"
    >
      + Add Photo Block
    </button>
  </div>

  {formDescBlocks.map((block, idx) => (
    <div key={block.id} className="p-2 bg-white border border-gray-200 rounded-sm space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-bold text-gray-600">
        <span>{block.type === 'text' ? `Text Block #${idx + 1}` : `Photo Block #${idx + 1}`}</span>
        <button
          type="button"
          onClick={() => setFormDescBlocks((prev) => prev.filter((b) => b.id !== block.id))}
          className="text-red-600"
        >
          Remove
        </button>
      </div>

      {block.type === 'text' ? (
        <textarea
          rows={3}
          value={block.content}
          onChange={(e) =>
            setFormDescBlocks((prev) =>
              prev.map((b) => (b.id === block.id ? { ...b, content: e.target.value } : b))
            )
          }
          placeholder="Yahan alag text likhein..."
          className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
        />
      ) : (
        <div className="space-y-1.5">
          <input
            type="text"
            value={block.content}
            onChange={(e) =>
              setFormDescBlocks((prev) =>
                prev.map((b) => (b.id === block.id ? { ...b, content: e.target.value } : b))
              )
            }
            placeholder="Photo URL ya upload link paste karein..."
            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
          />
          <input
            type="text"
            value={block.caption || ''}
            onChange={(e) =>
              setFormDescBlocks((prev) =>
                prev.map((b) => (b.id === block.id ? { ...b, caption: e.target.value } : b))
              )
            }
            placeholder="Optional caption..."
            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
          />
        </div>
      )}
    </div>
  ))}
</div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="bg-white border border-gray-200 rounded-sm p-3.5 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-extrabold text-[#0F1111]">
                                  Specification (Attribute &amp; Value)
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormSpecRows((prev) => [
                                      ...prev,
                                      { id: `sr-${Date.now()}`, key: '', value: '' },
                                    ])
                                  }
                                  className="text-xs font-bold bg-[#0071E3] text-white px-2.5 py-1 rounded-sm inline-flex items-center gap-1"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Add Row
                                </button>
                              </div>

                              <div className="space-y-2">
                                {formSpecRows.map((row) => (
                                  <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                                    <input
                                      type="text"
                                      value={row.key}
                                      onChange={(e) =>
                                        setFormSpecRows((prev) =>
                                          prev.map((r) =>
                                            r.id === row.id ? { ...r, key: e.target.value } : r
                                          )
                                        )
                                      }
                                      placeholder="Attribute (e.g. Application / Warranty)"
                                      className="col-span-4 px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm font-bold"
                                    />
                                    <input
                                      type="text"
                                      value={row.value}
                                      onChange={(e) =>
                                        setFormSpecRows((prev) =>
                                          prev.map((r) =>
                                            r.id === row.id ? { ...r, value: e.target.value } : r
                                          )
                                        )
                                      }
                                      placeholder="Specification Value"
                                      className="col-span-7 px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFormSpecRows((prev) =>
                                          prev.filter((r) => r.id !== row.id)
                                        )
                                      }
                                      className="col-span-1 text-rose-600 flex justify-center"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-sm p-3.5 space-y-3">
                              <div className="text-xs font-extrabold text-[#0F1111]">
                                Additional Details
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                  <label className="block font-bold mb-1">
                                    Minimum Order Quantity
                                  </label>
                                  <input
                                    type="text"
                                    value={formMoq}
                                    onChange={(e) => setFormMoq(e.target.value)}
                                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block font-bold mb-1">Production Capacity</label>
                                  <input
                                    type="text"
                                    value={formProductionCapacity}
                                    onChange={(e) => setFormProductionCapacity(e.target.value)}
                                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block font-bold mb-1">Warranty</label>
                                  <input
                                    type="text"
                                    value={formWarranty}
                                    onChange={(e) => setFormWarranty(e.target.value)}
                                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block font-bold mb-1">Delivery Time</label>
                                  <input
                                    type="text"
                                    value={formDeliveryTime}
                                    onChange={(e) => setFormDeliveryTime(e.target.value)}
                                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-sm"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold mb-1">
                                  Key Highlights (1 per line)
                                </label>
                                <textarea
                                  rows={2}
                                  value={formFeaturesText}
                                  onChange={(e) => setFormFeaturesText(e.target.value)}
                                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-sm"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          {editorTab === 'basic' ? (
                            <button
                              type="button"
                              onClick={() => setEditorTab('specs')}
                              className="py-2 px-4 bg-[#00A699] hover:bg-[#008C82] text-white font-extrabold text-xs rounded-sm inline-flex items-center gap-1"
                            >
                              <span>Save and Continue</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span />
                          )}

                          <button
                            type="submit"
                            className="py-2.5 px-5 bg-[#0071E3] hover:bg-[#005BB5] text-white font-extrabold text-xs sm:text-sm rounded-sm"
                          >
                            Finish &amp; Save Product
                          </button>
                        </div>
                      </form>
                    )}

                    <form
                      onSubmit={handleSaveBanner}
                      className="bg-[#F8FAFC] border border-gray-200 rounded-sm p-4 space-y-2"
                    >
                      <label className="block text-xs font-extrabold uppercase">
                        Top Announcement Banner
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={bannerText}
                          onChange={(e) => setBannerText(e.target.value)}
                          className="flex-1 px-3 py-1.5 text-xs border border-gray-300 rounded-sm bg-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-1.5 bg-[#071426] text-white text-xs font-bold rounded-sm"
                        >
                          Save Banner
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="lg:col-span-3 bg-[#F8FAFC] border border-gray-200 rounded-sm p-4 space-y-3 h-fit">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F1111]">Listing Score</span>
                      <span
                        className={`text-sm font-black ${
                          activeScore >= 70 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {activeScore}/100
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          activeScore >= 70 ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${activeScore}%` }}
                      />
                    </div>

                    <ul className="space-y-2 text-xs pt-1">
                      <li className="flex items-center justify-between">
                        <span>Name (&gt;=3 Words)</span>
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            (editorTab === 'create' ? newTitle : formTitle)
                              .trim()
                              .split(/\s+/)
                              .filter(Boolean).length >= 3
                              ? 'text-emerald-600'
                              : 'text-gray-300'
                          }`}
                        />
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Price &amp; Unit</span>
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            Number(editorTab === 'create' ? newPrice : formPrice) > 0
                              ? 'text-emerald-600'
                              : 'text-gray-300'
                          }`}
                        />
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Photos ({activePhotosCount}/{MAX_PHOTOS})</span>
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            activePhotosCount >= 1 ? 'text-emerald-600' : 'text-gray-300'
                          }`}
                        />
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Description (&gt;100 chars)</span>
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            (editorTab === 'create' ? newDescription : formDescription).trim()
                              .length >= 100
                              ? 'text-emerald-600'
                              : 'text-gray-300'
                          }`}
                        />
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Specifications &amp; MOQ</span>
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            (editorTab === 'create' ? newSpecRows : formSpecRows).filter(
                              (r) => r.key.trim() && r.value.trim()
                            ).length >= 2
                              ? 'text-emerald-600'
                              : 'text-gray-300'
                          }`}
                        />
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {isSiteEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 text-[#0F1111] shadow-2xl space-y-4">
            <h3 className="text-base font-extrabold">Edit Website Content</h3>

           <div className="space-y-1.5">
  <div className="flex items-center justify-between gap-2">
    <label className="text-xs font-semibold">Logo Path (e.g. /logo.png)</label>
    <label className="px-2.5 py-1 rounded bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-bold cursor-pointer">
      Upload Photo
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              setSiteContent({ ...siteContent, logoSrc: reader.result });
            }
          };
          reader.readAsDataURL(file);
          e.target.value = '';
        }}
      />
    </label>
  </div>
  <input
    type="text"
    value={siteContent.logoSrc}
    onChange={(e) => setSiteContent({ ...siteContent, logoSrc: e.target.value })}
    className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
  />
  {siteContent.logoSrc && (
    <img
      src={siteContent.logoSrc}
      alt="Logo Preview"
      className="h-10 w-auto object-contain rounded border border-gray-200 p-1 bg-white"
    />
  )}
</div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Hero Badge Text</label>
              <input
                type="text"
                value={siteContent.heroBadge}
                onChange={(e) =>
                  setSiteContent({ ...siteContent, heroBadge: e.target.value })
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Services Heading</label>
              <input
                type="text"
                value={siteContent.servicesHeading}
                onChange={(e) =>
                  setSiteContent({ ...siteContent, servicesHeading: e.target.value })
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold block">
                  Banner / Showcase Product (Jo chunein wahi chalega)
                </label>
                <select
                  value={siteContent.heroProductId || ''}
                  onChange={(e) => {
                    setHeroSlideIdx(0);
                    setSiteContent((prev) => ({ ...prev, heroProductId: e.target.value }));
                  }}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Auto / Default Showcase</option>
                  {products.map((prod) => (
                    <option key={prod.id} value={String(prod.id)}>
                      {prod.title}
                    </option>
                  ))}
                </select>
              </div>
            <div className="space-y-1">
                <label className="text-xs font-semibold block">Website / Brand Name</label>
                <input
                  type="text"
                  value={siteContent.siteName || ''}
                  onChange={(e) =>
                    setSiteContent((prev) => ({ ...prev, siteName: e.target.value }))
                  }
                  placeholder="SP ENTERPRISES"
                  className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold block">Top Offer Banner Text</label>
                <input
                  type="text"
                  value={siteContent.topBannerText ?? bannerText}
                  onChange={(e) => {
                    setBannerText(e.target.value);
                    setSiteContent((prev) => ({ ...prev, topBannerText: e.target.value }));
                  }}
                  className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">
                    Auto Showcase ke 6 Products Chunein ({(siteContent.heroProductIds || []).length}/6)
                  </label>
                  {(siteContent.heroProductIds?.length || 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeroSlideIdx(0);
                        setSiteContent((prev) => ({ ...prev, heroProductIds: [] }));
                      }}
                      className="text-[11px] font-semibold text-[#0066CC] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="max-h-40 overflow-y-auto rounded border border-gray-300 p-2 space-y-1.5 bg-gray-50">
                  {products.map((prod) => {
                    const idStr = String(prod.id);
                    const currentIds = siteContent.heroProductIds || [];
                    const checked = currentIds.includes(idStr);
                    const limitReached = !checked && currentIds.length >= 6;

                    return (
                      <label
                        key={prod.id}
                        className={`flex items-center gap-2 text-xs py-0.5 ${
                          limitReached ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={limitReached}
                          onChange={(e) => {
                            setHeroSlideIdx(0);
                            setSiteContent((prev) => {
                              const current = prev.heroProductIds || [];
                              if (e.target.checked) {
                                if (current.length >= 6) return prev;
                                return { ...prev, heroProductIds: [...current, idStr] };
                              }
                              return {
                                ...prev,
                                heroProductIds: current.filter((x) => x !== idStr),
                              };
                            });
                          }}
                        />
                        <span className="truncate">{prod.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSiteEditorOpen(false)}
                className="rounded border border-gray-300 px-3 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSavingSiteContent}
                onClick={handleSaveSiteContent}
                className="rounded bg-[#0066CC] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#0052A3]"
              >
                {isSavingSiteContent ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}