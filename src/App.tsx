import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {
  FAQS,
  IMAGES,
  INGREDIENTS,
  IngredientNode,
  PRODUCTS,
  ProductItem,
  TESTIMONIALS,
} from './data/sayoriData';
import { SayoriWordmark } from './components/SayoriWordmark';
import { ThreeElixirShowcase } from './components/ThreeElixirShowcase';
import { NavbarMenuDrawer } from './components/NavbarMenuDrawer';
import { CartEntry, ShopCartDrawer } from './components/ShopCartDrawer';
import { PolicyModal, PolicyType } from './components/PolicyModal';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<PolicyType>(null);

  const [cart, setCart] = useState<CartEntry[]>([
    { product: PRODUCTS[0], quantity: 1 },
  ]);

  const [activeIngredient, setActiveIngredient] =
    useState<IngredientNode | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  // Smooth scrolling (Lenis + GSAP ScrollTrigger sync) & entrance choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      // Hero gentle entrance
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Subtle Hero photo parallax on scroll
      gsap.to('.hero-bg-img', {
        yPercent: 10,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Generic section fade-up reveals
      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Fan cards entrance
      gsap.from('.fan-card', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.fan-cards-wrap',
          start: 'top 84%',
          once: true,
        },
      });

      // Clinical percentage count-ups
      gsap.utils.toArray<HTMLElement>('.stat-counter').forEach((el) => {
        const target = Number(el.dataset.target || 0);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}%`;
          },
        });
      });

      // Bottom CTA botanical parallax
      gsap.to('.cta-nature-img', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '#nature-cta',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, pageRef);

    return () => {
      ctx.revert();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -16 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const visibleTestimonials = [0, 1, 2].map(
    (offset) => TESTIMONIALS[(activeSlide + offset) % TESTIMONIALS.length]
  );

  const handlePrevSlide = () => {
    setActiveSlide(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const ingredientCards: Record<IngredientNode['position'], IngredientNode> = {
    'top-left': INGREDIENTS[0],
    'top-right': INGREDIENTS[1],
    'bottom-left': INGREDIENTS[2],
    'bottom-right': INGREDIENTS[3],
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[#EAE2D6] text-[#1E1813] overflow-x-hidden"
    >
      {/* =========================================================
          1. HERO SECTION
         ========================================================= */}
      <section id="hero" className="p-3 sm:p-5 md:p-6">
        <div className="relative mx-auto flex min-h-[600px] max-w-[1400px] flex-col justify-between overflow-hidden rounded-[22px] sm:rounded-[28px] bg-[#2B2017] px-6 py-7 sm:min-h-[680px] sm:px-10 sm:py-9 lg:min-h-[760px] lg:px-12 lg:py-10">
          {/* Background Macro Portrait */}
          <img
            src={IMAGES.heroSkin}
            alt="Radiant sun-kissed natural skin close-up"
            referrerPolicy="no-referrer"
            className="hero-bg-img pointer-events-none absolute inset-0 h-full w-full scale-[1.02] object-cover object-[52%_38%]"
          />
          {/* Contrast Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/55"
          />

          {/* Top Bar inside Hero */}
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="mx-auto mt-6 max-w-[330px] text-center sm:mx-0 sm:mt-0 sm:max-w-[400px] sm:text-left">
              <h1 className="hero-reveal text-[34px] font-medium leading-[1.06] tracking-[-0.025em] text-[#FAF7F2] text-balance sm:text-[44px] lg:text-[52px]">
                Where ritual meets radiant skin.
              </h1>
              <p className="hero-reveal mt-3 text-[12px] leading-[1.55] text-[#F2ECE4]/90 sm:max-w-[310px] sm:text-[13px]">
                Thoughtfully crafted skincare designed to simplify your daily
                ritual, nourish your skin with intention, and reveal a naturally
                healthy.
              </p>
              <div className="hero-reveal mt-5">
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  className="inline-flex items-center justify-center rounded-full border border-white/75 bg-black/15 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-all duration-200 hover:bg-[#FAF7F2] hover:text-[#201812] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                >
                  SHOP SAYORI
                </button>
              </div>
            </div>

            {/* Top-Right Square Menu Button + Optional Bag Pill */}
            <div className="hero-reveal absolute right-0 top-0 flex items-center gap-2 sm:static">
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  aria-label={`Open shopping bag with ${cartCount} items`}
                  className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-white/95 px-3 text-xs font-semibold text-[#201812] shadow-sm transition-transform duration-200 hover:scale-[1.03]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{cartCount}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/95 text-[#201812] shadow-sm transition-transform duration-200 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="flex flex-col gap-[4.5px]">
                  <span className="block h-[1.75px] w-4 rounded-full bg-[#201812]" />
                  <span className="block h-[1.75px] w-4 rounded-full bg-[#201812]" />
                </span>
              </button>
            </div>
          </div>

          {/* Bottom Bar inside Hero */}
          <div className="relative z-10 mt-14 flex flex-col items-center justify-between gap-6 sm:mt-20 sm:flex-row sm:items-end">
            {/* Social Proof Cluster (Top on Mobile, Right on Desktop) */}
            <div className="hero-reveal order-1 flex flex-col items-center gap-1.5 sm:order-2 sm:items-end">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  <img
                    src={IMAGES.aboutApplying}
                    alt="Verified SAYORI customer"
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full border border-white/80 object-cover object-top"
                  />
                  <img
                    src={IMAGES.aboutPeaceful}
                    alt="Verified SAYORI customer"
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full border border-white/80 object-cover object-top"
                  />
                  <img
                    src={IMAGES.ctaNature}
                    alt="Verified SAYORI customer"
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full border border-white/80 object-cover object-top"
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-0.5 text-[#FAF7F2]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-2.5 w-2.5 fill-[#FAF7F2] text-[#FAF7F2]"
                      />
                    ))}
                  </div>
                  <span className="mt-0.5 text-[10px] font-medium text-[#FAF7F2]/95">
                    Trusted by 10K+ patients
                  </span>
                </div>
              </div>
            </div>

            {/* Huge SAYORI Editorial Wordmark */}
            <div className="hero-reveal order-2 sm:order-1">
              <SayoriWordmark
                className="text-[76px] sm:text-[118px] md:text-[152px] lg:text-[184px]"
                color="#FAF7F2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. ABOUT SAYORI & 3-CARD FAN SHOWCASE
         ========================================================= */}
      <section
        id="about"
        className="mx-auto max-w-[1200px] px-4 py-16 sm:py-24 lg:py-28"
      >
        <div className="reveal-up text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#5C5349]">
            • ABOUT SAYORI
          </p>
          <h2 className="mx-auto mt-4 max-w-[780px] text-[22px] font-medium leading-[1.24] tracking-[-0.02em] text-[#1E1813] text-balance sm:text-[29px] md:text-[34px]">
            We are dedicated to elevating everyday skincare through thoughtful
            rituals, considered formulas, and timeless beauty designed to bring
            out your skin&apos;s natural radiance.
          </h2>
        </div>

        {/* 3-Card Fanned Showcase with Live 3D Bottle Centerpiece */}
        <div className="fan-cards-wrap mt-12 flex items-center justify-center sm:mt-16">
          {/* Left Portrait Card */}
          <div className="fan-card relative z-0 -mr-3 h-[156px] w-[116px] -rotate-6 translate-y-2 overflow-hidden rounded-[16px] shadow-md transition-transform duration-300 hover:z-20 hover:rotate-0 hover:scale-105 sm:-mr-2 sm:h-[250px] sm:w-[192px] sm:rounded-[20px] md:h-[290px] md:w-[224px]">
            <img
              src={IMAGES.aboutApplying}
              alt="Woman applying SAYORI botanical cream"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          </div>

          {/* Center 3D Product Card */}
          <div className="fan-card relative z-10 h-[176px] w-[132px] overflow-hidden rounded-[16px] bg-gradient-to-b from-[#3E4A26] via-[#2C351B] to-[#1D2311] shadow-xl transition-transform duration-300 hover:scale-[1.03] sm:h-[278px] sm:w-[214px] sm:rounded-[20px] md:h-[318px] md:w-[244px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(232,220,194,0.18),transparent_65%)]"
            />
            <ThreeElixirShowcase variant="card" className="h-full w-full" />
          </div>

          {/* Right Portrait Card */}
          <div className="fan-card relative z-0 -ml-3 h-[156px] w-[116px] rotate-6 translate-y-2 overflow-hidden rounded-[16px] shadow-md transition-transform duration-300 hover:z-20 hover:rotate-0 hover:scale-105 sm:-ml-2 sm:h-[250px] sm:w-[192px] sm:rounded-[20px] md:h-[290px] md:w-[224px]">
            <img
              src={IMAGES.aboutPeaceful}
              alt="Peaceful glowing skin ritual"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>

        <div className="reveal-up mt-10 flex justify-center sm:mt-12">
          <button
            type="button"
            onClick={() => setShopOpen(true)}
            className="rounded-full border border-[#1E1813]/30 px-6 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#1E1813] transition-all duration-200 hover:border-[#201812] hover:bg-[#201812] hover:text-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#201812] whitespace-nowrap"
          >
            SHOP SAYORI
          </button>
        </div>
      </section>

      {/* =========================================================
          3. CLINICAL RESULTS & DARK ESPRESSO FEATURE
         ========================================================= */}
      <section id="results" className="px-3 sm:px-5 md:px-6">
        <div className="mx-auto max-w-[1400px] rounded-[22px] sm:rounded-[28px] bg-[#201812] px-5 py-10 text-[#FAF7F2] sm:p-10 md:p-14 lg:p-16">
          <div className="grid grid-cols-2 items-center gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Copy Block (Top Centered on Mobile, Right Column on Desktop) */}
            <div className="reveal-up col-span-2 order-1 mb-4 text-center lg:col-span-4 lg:order-3 lg:mb-0 lg:pl-4 lg:text-left">
              <h2 className="text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[#FAF7F2] text-balance sm:text-[34px] lg:text-[38px]">
                Looking for healthier skin?
              </h2>
              <p className="mx-auto mt-3 max-w-xs text-[12px] leading-[1.6] text-[#C4BBB0] sm:text-[13px] lg:mx-0">
                Discover thoughtfully crafted formulas designed to hydrate,
                smooth, and restore your skin&apos;s natural balance.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  className="rounded-full border border-white/40 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-all duration-200 hover:bg-[#FAF7F2] hover:text-[#201812] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                >
                  EXPLORE SAYORI
                </button>
              </div>
            </div>

            {/* Tube in Hand Card + Stat */}
            <div className="reveal-up col-span-1 order-2 flex flex-col lg:col-span-4 lg:order-1">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[14px] sm:rounded-[18px] bg-[#2F241B]">
                <img
                  src={IMAGES.handElixir}
                  alt="Hand holding SAYORI Pure Skin Facial Elixir tube in sunlight"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                {/* Subtle bottle imprint matching the olive-green SAYORI tube */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[48%] top-[44%] -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] text-center opacity-85 select-none"
                >
                  <p className="font-serif-brand text-[10px] sm:text-[14px] tracking-[-0.04em] text-[#EAE2D3]">
                    SAYORI
                  </p>
                  <p className="text-[5px] sm:text-[6px] tracking-[0.18em] uppercase text-[#EAE2D3]/90">
                    PURE SKIN
                  </p>
                  <p className="text-[4.5px] sm:text-[5.5px] tracking-[0.16em] uppercase text-[#EAE2D3]/80">
                    FACIAL ELIXIR
                  </p>
                </div>
              </div>
              <div className="mt-3 sm:mt-4">
                <p
                  data-target="87"
                  className="stat-counter tabular-nums text-[28px] font-medium leading-none tracking-tight text-[#FAF7F2] sm:text-[38px] lg:text-[42px]"
                >
                  87%
                </p>
                <p className="mt-1.5 text-[11px] text-[#BFB6AA] sm:text-xs">
                  Skin looks visibly smoother
                </p>
              </div>
            </div>

            {/* Stat + Water Cleanser Card */}
            <div className="reveal-up col-span-1 order-3 flex flex-col lg:col-span-4 lg:order-2">
              <div className="order-1 mb-3 sm:mb-4">
                <p
                  data-target="91"
                  className="stat-counter tabular-nums text-[28px] font-medium leading-none tracking-tight text-[#FAF7F2] sm:text-[38px] lg:text-[42px]"
                >
                  91%
                </p>
                <p className="mt-1.5 text-[11px] text-[#BFB6AA] sm:text-xs">
                  Skin feels deeply hydrated
                </p>
              </div>
              <div className="order-2 aspect-[3/4] overflow-hidden rounded-[14px] sm:rounded-[18px] bg-[#2F241B]">
                <img
                  src={IMAGES.statsWater}
                  alt="Dewy hydrated skin during cleansing ritual"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. INGREDIENT SPOTLIGHT (THREE.JS 3D INTERACTIVE SHOWCASE)
         ========================================================= */}
      <section
        id="ingredients"
        className="mx-auto max-w-[1200px] px-4 py-16 sm:py-24 lg:py-28"
      >
        <div className="reveal-up text-center">
          <h2 className="mx-auto max-w-[440px] text-[28px] font-medium leading-[1.14] tracking-[-0.02em] text-[#1E1813] text-balance sm:text-[36px] md:text-[42px]">
            What&apos;s Inside Matters to Your Skin
          </h2>
        </div>

        {/* Interactive 3D Stage + 4 Ingredient Callouts */}
        <div className="relative mx-auto mt-8 max-w-[880px] sm:mt-12">
          {/* Warm Sunlit Soft Glow Behind Bottle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,250,240,0.92)_0%,rgba(234,226,214,0)_72%)] sm:h-[460px] sm:w-[460px]"
          />

          {/* SVG Curved Botanical Pointer Lines (Desktop/Tablet) */}
          <svg
            viewBox="0 0 880 520"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full md:block"
          >
            {/* Top-left Niacinamide */}
            <path
              d="M250 112 C320 112, 345 155, 376 190"
              stroke={
                activeIngredient?.id === 'niacinamide'
                  ? '#323922'
                  : 'rgba(30,24,19,0.22)'
              }
              strokeWidth={activeIngredient?.id === 'niacinamide' ? '1.6' : '1.1'}
            />
            <circle
              cx="376"
              cy="190"
              r="3.5"
              fill={
                activeIngredient?.id === 'niacinamide' ? '#323922' : '#5C5349'
              }
            />

            {/* Top-right Centella */}
            <path
              d="M645 148 C580 148, 540 165, 502 184"
              stroke={
                activeIngredient?.id === 'centella'
                  ? '#323922'
                  : 'rgba(30,24,19,0.22)'
              }
              strokeWidth={activeIngredient?.id === 'centella' ? '1.6' : '1.1'}
            />
            <circle
              cx="502"
              cy="184"
              r="3.5"
              fill={
                activeIngredient?.id === 'centella' ? '#323922' : '#5C5349'
              }
            />

            {/* Bottom-left Hyaluronic Acid */}
            <path
              d="M230 356 C295 356, 330 340, 388 320"
              stroke={
                activeIngredient?.id === 'hyaluronic'
                  ? '#323922'
                  : 'rgba(30,24,19,0.22)'
              }
              strokeWidth={activeIngredient?.id === 'hyaluronic' ? '1.6' : '1.1'}
            />
            <circle
              cx="388"
              cy="320"
              r="3.5"
              fill={
                activeIngredient?.id === 'hyaluronic' ? '#323922' : '#5C5349'
              }
            />

            {/* Bottom-right Squalane */}
            <path
              d="M625 408 C560 408, 520 380, 488 352"
              stroke={
                activeIngredient?.id === 'squalane'
                  ? '#323922'
                  : 'rgba(30,24,19,0.22)'
              }
              strokeWidth={activeIngredient?.id === 'squalane' ? '1.6' : '1.1'}
            />
            <circle
              cx="488"
              cy="352"
              r="3.5"
              fill={
                activeIngredient?.id === 'squalane' ? '#323922' : '#5C5349'
              }
            />
          </svg>

          {/* Interactive Three.js 3D Bottle Stage */}
          <div className="relative z-10 mx-auto h-[340px] w-full max-w-[440px] sm:h-[460px] sm:max-w-[520px] md:h-[520px]">
            <ThreeElixirShowcase
              variant="interactive"
              activeIngredientId={activeIngredient?.id ?? null}
              targetRotation={activeIngredient?.targetRotation ?? null}
              className="h-full w-full"
            />
          </div>

          {/* 4 Floating Callout Cards */}
          {(
            [
              {
                pos: 'top-left',
                classes:
                  'left-0 top-2 sm:left-4 sm:top-8 md:left-6 md:top-16',
              },
              {
                pos: 'top-right',
                classes:
                  'right-0 top-12 sm:right-4 sm:top-20 md:right-4 md:top-24',
              },
              {
                pos: 'bottom-left',
                classes:
                  'left-0 bottom-8 sm:left-4 sm:bottom-20 md:left-2 md:bottom-28',
              },
              {
                pos: 'bottom-right',
                classes:
                  'right-0 bottom-0 sm:right-4 sm:bottom-10 md:right-6 md:bottom-14',
              },
            ] as const
          ).map(({ pos, classes }) => {
            const node = ingredientCards[pos];
            const isSelected = activeIngredient?.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() =>
                  setActiveIngredient(isSelected ? null : node)
                }
                onMouseEnter={() => setActiveIngredient(node)}
                className={`absolute z-20 max-w-[155px] rounded-xl border px-3 py-2 text-left transition-all duration-200 sm:max-w-[215px] sm:px-4 sm:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323922] ${
                  isSelected
                    ? 'border-[#323922] bg-[#FAF7F2] shadow-md -translate-y-0.5'
                    : 'border-[#1E1813]/10 bg-[#F7F3EC]/95 shadow-sm hover:border-[#323922]/60'
                } ${classes}`}
              >
                <p className="text-[11px] font-semibold text-[#1E1813] sm:text-[13px]">
                  {node.name}
                </p>
                <p className="mt-0.5 text-[9.5px] leading-snug text-[#5C5349] sm:text-[11px]">
                  {node.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Ingredient Detail Note / Interactive Cue */}
        <div className="mt-6 flex min-h-[44px] items-center justify-center">
          {activeIngredient ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-[#1E1813]/10 bg-[#FAF7F2] px-5 py-2.5 text-center text-xs text-[#1E1813] shadow-sm">
              <span className="font-semibold">{activeIngredient.name}</span>
              <span aria-hidden="true" className="text-[#8B7E6D]">
                ·
              </span>
              <span className="text-[#5C5349]">
                {activeIngredient.concentration}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#8B7E6D]">
                —
              </span>
              <span className="text-[#4A423A]">{activeIngredient.benefit}</span>
            </div>
          ) : (
            <p className="text-[11px] text-[#6D6358]">
              Drag the 3D bottle to inspect · Select any botanical active above
            </p>
          )}
        </div>
      </section>

      {/* =========================================================
          5. CUSTOMER TESTIMONIALS (DEEP OLIVE SECTION)
         ========================================================= */}
      <section id="testimonials" className="px-3 sm:px-5 md:px-6">
        <div className="mx-auto max-w-[1400px] rounded-[22px] sm:rounded-[28px] bg-[#323922] px-5 py-10 text-[#FAF7F2] sm:p-10 md:p-14">
          {/* Header Row */}
          <div className="reveal-up flex flex-col items-center justify-between gap-4 md:flex-row md:items-end">
            <h2 className="max-w-[420px] text-center text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-[#FAF7F2] text-balance sm:text-[34px] md:text-left md:text-[38px]">
              What Our Customers Say About SAYORI
            </h2>

            <div className="hidden items-center gap-2.5 md:flex">
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous customer testimonials"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-[#FAF7F2] transition-colors hover:bg-[#FAF7F2] hover:text-[#201812] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next customer testimonials"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FAF7F2] text-[#201812] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Desktop 3-Column Grid */}
          <div className="mt-8 hidden gap-5 md:grid md:grid-cols-3">
            {visibleTestimonials.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-[18px] bg-[#F5F1E9] p-5 text-[#1E1813] shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <h3 className="text-[15px] font-semibold tracking-tight text-[#1E1813]">
                    {item.title}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-0.5 text-[#1E1813]">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3 w-3 fill-[#1E1813] text-[#1E1813]"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-[12.5px] leading-[1.6] text-[#4A423A]">
                    {item.quote}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#1E1813]">
                    {item.author}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <div className="aspect-[4/3.6] overflow-hidden rounded-[10px] bg-[#DED5C8]">
                      <img
                        src={item.beforeImage}
                        alt={`${item.author} skin before SAYORI`}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover ${item.beforeCropClass}`}
                      />
                    </div>
                    <p className="mt-1.5 text-center text-[11px] font-medium text-[#5C5349]">
                      Before
                    </p>
                  </div>
                  <div>
                    <div className="aspect-[4/3.6] overflow-hidden rounded-[10px] bg-[#DED5C8]">
                      <img
                        src={item.afterImage}
                        alt={`${item.author} skin after 6 weeks of SAYORI`}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover ${item.afterCropClass}`}
                      />
                    </div>
                    <p className="mt-1.5 text-center text-[11px] font-medium text-[#5C5349]">
                      After
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Mobile Single Carousel Card + Dots */}
          <div className="mt-7 md:hidden">
            {(() => {
              const item = TESTIMONIALS[activeSlide];
              return (
                <article className="rounded-[18px] bg-[#F5F1E9] p-5 text-[#1E1813] shadow-sm">
                  <h3 className="text-[15px] font-semibold tracking-tight text-[#1E1813]">
                    {item.title}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-0.5 text-[#1E1813]">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3 w-3 fill-[#1E1813] text-[#1E1813]"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-[13px] leading-[1.6] text-[#4A423A]">
                    {item.quote}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#1E1813]">
                    {item.author}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <div className="aspect-square overflow-hidden rounded-[10px] bg-[#DED5C8]">
                        <img
                          src={item.beforeImage}
                          alt={`${item.author} skin before SAYORI`}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover ${item.beforeCropClass}`}
                        />
                      </div>
                      <p className="mt-1.5 text-center text-[11px] font-medium text-[#5C5349]">
                        Before
                      </p>
                    </div>
                    <div>
                      <div className="aspect-square overflow-hidden rounded-[10px] bg-[#DED5C8]">
                        <img
                          src={item.afterImage}
                          alt={`${item.author} skin after SAYORI`}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover ${item.afterCropClass}`}
                        />
                      </div>
                      <p className="mt-1.5 text-center text-[11px] font-medium text-[#5C5349]">
                        After
                      </p>
                    </div>
                  </div>
                </article>
              );
            })()}

            <div className="mt-5 flex items-center justify-center gap-2">
              {TESTIMONIALS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`View testimonial by ${t.author}`}
                  className={`h-2 w-2 rounded-full transition-all ${
                    activeSlide === idx
                      ? 'bg-[#FAF7F2] scale-110'
                      : 'border border-[#FAF7F2]/60 bg-transparent'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          6. FREQUENTLY ASKED QUESTIONS
         ========================================================= */}
      <section
        id="faq"
        className="mx-auto max-w-[760px] px-4 py-16 sm:py-24 lg:py-28"
      >
        <div className="reveal-up text-center">
          <h2 className="mx-auto max-w-[360px] text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1E1813] text-balance sm:text-[36px] md:text-[40px]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-2.5 sm:mt-12">
          {FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-[12px] border border-[#1E1813]/6 bg-[#F8F5EE] transition-colors hover:bg-[#FAF7F2]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323922] rounded-[12px]"
                >
                  <span className="text-[13px] font-medium text-[#1E1813] sm:text-[14px]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5C5349] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 text-[12px] leading-[1.6] text-[#5C5349] sm:text-[13px]">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          7. NATURE'S TOUCH BOTANICAL CTA BANNER
         ========================================================= */}
      <section id="nature-cta" className="px-3 pb-4 sm:px-5 sm:pb-5 md:px-6 md:pb-6">
        <div className="relative mx-auto flex min-h-[380px] max-w-[1400px] items-end overflow-hidden rounded-[22px] sm:min-h-[430px] sm:rounded-[28px] md:min-h-[470px] bg-[#1F2715]">
          <img
            src={IMAGES.ctaNature}
            alt="Woman surrounded by sunlit botanical foliage"
            referrerPolicy="no-referrer"
            className="cta-nature-img pointer-events-none absolute inset-0 h-[112%] w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
          />

          <div className="relative z-10 flex w-full flex-col justify-between gap-6 p-6 sm:p-10 md:flex-row md:items-end md:p-12">
            <h2 className="reveal-up mx-auto max-w-[420px] text-center text-[28px] font-medium leading-[1.08] tracking-[-0.02em] text-[#FAF7F2] text-balance sm:text-[36px] md:mx-0 md:text-left md:text-[42px]">
              Nourish your skin with nature&apos;s touch!
            </h2>

            <div className="reveal-up mx-auto max-w-[330px] text-center md:mx-0 md:text-left">
              <p className="text-[11.5px] leading-[1.6] text-[#F2ECE4]/90 sm:text-[12.5px]">
                Discover gentle, effective skincare crafted to bring out your
                skin&apos;s natural radiance and help you feel confident in your
                skin every day.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShopOpen(true)}
                  className="rounded-full border border-white/70 bg-black/15 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-all duration-200 hover:bg-[#FAF7F2] hover:text-[#201812] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                >
                  SHOP SAYORI
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          8. FOOTER
         ========================================================= */}
      <footer className="px-3 pb-5 sm:px-5 sm:pb-6 md:px-6">
        <div className="mx-auto max-w-[1400px] rounded-[22px] sm:rounded-[28px] bg-[#201812] px-6 py-12 text-[#FAF7F2] sm:px-12 sm:py-14 md:px-16 md:py-16">
          <div className="flex justify-center">
            <SayoriWordmark
              className="text-[52px] sm:text-[66px]"
              color="#FAF7F2"
            />
          </div>

          <div className="mx-auto mt-10 grid max-w-[780px] grid-cols-1 gap-8 text-center sm:mt-12 sm:grid-cols-3 sm:text-left">
            {/* Quick Links */}
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8D0C4]">
                QUICK LINKS
              </h3>
              <ul className="mt-3 space-y-1.5 text-[11.5px] text-[#BFB6AA]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('hero')}
                    className="hover:text-[#FAF7F2] transition-colors"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShopOpen(true)}
                    className="hover:text-[#FAF7F2] transition-colors"
                  >
                    Shop
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ingredients')}
                    className="hover:text-[#FAF7F2] transition-colors"
                  >
                    Science
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('about')}
                    className="hover:text-[#FAF7F2] transition-colors"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('testimonials')}
                    className="hover:text-[#FAF7F2] transition-colors"
                  >
                    Stories
                  </button>
                </li>
              </ul>
            </div>

            {/* Follow Us */}
            <div className="flex flex-col items-center sm:items-start">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8D0C4]">
                FOLLOW US
              </h3>
              <div className="mt-3.5 flex items-center gap-2.5">
                <a
                  href="#hero"
                  aria-label="SAYORI on Facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('hero');
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF7F2] text-[#201812] transition-transform hover:scale-105"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5 9H16V6h-2.5C11.6 6 10 7.6 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13v-1.5c0-.3.2-.5.5-.5Z" />
                  </svg>
                </a>
                <a
                  href="#hero"
                  aria-label="SAYORI on Instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('hero');
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF7F2] text-[#201812] transition-transform hover:scale-105"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href="#hero"
                  aria-label="SAYORI on X"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('hero');
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF7F2] text-[#201812] transition-transform hover:scale-105"
                >
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.2 3H21l-6.5 7.4L22 21h-5.9l-4.6-6-5.3 6H3.4l7-8L3 3h6l4.2 5.5L18.2 3Zm-1 16h1.6L8 4.9H6.3L17.2 19Z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8D0C4]">
                CONTACT
              </h3>
              <div className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-[#BFB6AA]">
                <p>
                  John Doe, 456 Elm Street,
                  <br />
                  Suite 3, Los Angeles, CA
                  <br />
                  90001, USA
                </p>
                <p>
                  <a
                    href="mailto:hello@sayori.com"
                    className="hover:text-[#FAF7F2] transition-colors"
                  >
                    hello@sayori.com
                  </a>
                </p>
                <p className="tabular-nums">+921-24435656</p>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-6 text-center text-[10px] text-[#9B9186]">
            <p>© 2026 SAYORI. All rights reserved.</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPolicyModal('terms')}
                className="hover:text-[#FAF7F2] transition-colors"
              >
                Terms &amp; Conditions
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => setPolicyModal('privacy')}
                className="hover:text-[#FAF7F2] transition-colors"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => setPolicyModal('cookies')}
                className="hover:text-[#FAF7F2] transition-colors"
              >
                Cookies Settings
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Overlays */}
      <NavbarMenuDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={scrollToSection}
        onOpenShop={() => setShopOpen(true)}
        cartCount={cartCount}
      />

      <ShopCartDrawer
        isOpen={shopOpen}
        onClose={() => setShopOpen(false)}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      <PolicyModal
        policy={policyModal}
        onClose={() => setPolicyModal(null)}
      />
    </div>
  );
}
