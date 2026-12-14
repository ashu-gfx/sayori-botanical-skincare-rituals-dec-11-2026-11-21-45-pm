import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, ShoppingBag, CheckCircle2, Trash2 } from 'lucide-react';
import { PRODUCTS, ProductItem } from '../data/sayoriData';

export interface CartEntry {
  product: ProductItem;
  quantity: number;
}

interface ShopCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartEntry[];
  onAddToCart: (product: ProductItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const ShopCartDrawer: React.FC<ShopCartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [activeTab, setActiveTab] = useState<'shop' | 'bag'>('shop');
  const [checkoutDone, setCheckoutDone] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCheckout = () => {
    setCheckoutDone(true);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shop SAYORI and shopping bag"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#201812]/55 transition-opacity duration-200"
      />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-[#F7F3EC] text-[#1E1813] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#1E1813]/10 px-6 py-5">
          <div className="flex items-center gap-2 rounded-lg bg-[#EAE2D6] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('shop');
                setCheckoutDone(false);
              }}
              className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'shop'
                  ? 'bg-[#201812] text-[#FAF7F2]'
                  : 'text-[#5C5349] hover:text-[#1E1813]'
              }`}
            >
              Collection
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bag')}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'bag'
                  ? 'bg-[#201812] text-[#FAF7F2]'
                  : 'text-[#5C5349] hover:text-[#1E1813]'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">Bag ({totalItems})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shop drawer"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1E1813]/15 text-[#1E1813] transition-colors hover:bg-[#201812] hover:text-[#FAF7F2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'shop' ? (
            <div className="space-y-5">
              <div className="mb-2">
                <h2 className="text-xl font-medium tracking-tight text-[#1E1813]">
                  Thoughtfully Crafted Formulas
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5C5349]">
                  Botanical barrier care crafted in Los Angeles · Dermatologist tested &amp; fragrance-free.
                </p>
              </div>

              {PRODUCTS.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 rounded-2xl border border-[#1E1813]/10 bg-[#FAF7F2] p-4 transition-shadow hover:shadow-sm"
                >
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#EAE2D6]">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-[#5C5349]">
                            {product.tag} · {product.volume}
                          </p>
                          <h3 className="mt-0.5 text-sm font-semibold text-[#1E1813]">
                            {product.name}
                          </h3>
                        </div>
                        <span className="tabular-nums text-sm font-semibold text-[#1E1813]">
                          ${product.price}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5C5349] line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-[#6D6358]">
                        {product.keyIngredients.slice(0, 2).join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onAddToCart(product);
                          setActiveTab('bag');
                          setCheckoutDone(false);
                        }}
                        className="shrink-0 whitespace-nowrap rounded-full bg-[#323922] px-4 py-1.5 text-[11px] font-medium text-[#FAF7F2] transition-colors hover:bg-[#201812]"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : checkoutDone ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#323922]/10 text-[#323922]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-xl font-medium text-[#1E1813]">
                Order #SY-1042 Confirmed
              </h3>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#5C5349]">
                Thank you for choosing SAYORI. Your botanical skincare ritual is being prepared for complimentary carbon-neutral dispatch.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutDone(false);
                  setActiveTab('shop');
                }}
                className="mt-6 rounded-full border border-[#201812] px-6 py-2 text-xs font-medium text-[#201812] transition-colors hover:bg-[#201812] hover:text-[#FAF7F2]"
              >
                Continue Exploring
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#9D9387]" />
              <h3 className="mt-4 text-base font-medium text-[#1E1813]">
                Your ritual bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-xs text-[#5C5349]">
                Explore our Pure Skin Facial Elixir and botanical formulas to begin your daily routine.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('shop')}
                className="mt-5 rounded-full bg-[#323922] px-5 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#201812]"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-4 rounded-2xl border border-[#1E1813]/10 bg-[#FAF7F2] p-4"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1E1813]">
                          {product.name}
                        </h4>
                        <p className="text-[11px] text-[#5C5349]">
                          {product.volume}
                        </p>
                      </div>
                      <span className="tabular-nums text-sm font-semibold text-[#1E1813]">
                        ${product.price * quantity}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-[#1E1813]/15 bg-[#F7F3EC] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#1E1813] hover:bg-[#EAE2D6]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-medium tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#1E1813] hover:bg-[#EAE2D6]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#6D6358] transition-colors hover:text-[#201812]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bag Footer Summary */}
        {activeTab === 'bag' && cart.length > 0 && !checkoutDone && (
          <div className="border-t border-[#1E1813]/10 bg-[#FAF7F2] px-6 py-5">
            <div className="flex items-center justify-between text-xs text-[#5C5349]">
              <span>Complimentary Shipping</span>
              <span>{subtotal >= 75 ? 'Free' : '$8'}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-base font-semibold text-[#1E1813]">
              <span>Estimated Total</span>
              <span className="tabular-nums">
                ${subtotal + (subtotal >= 75 ? 0 : 8)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 w-full rounded-full bg-[#201812] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#323922]"
            >
              Complete Ritual Order
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
