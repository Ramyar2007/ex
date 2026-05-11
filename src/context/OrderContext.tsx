import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type ContactInfo = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
};

type ShippingInfo = {
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type OrderState = {
  orderId: string;
  contact: ContactInfo;
  shipping: ShippingInfo;
  paymentIntentId: string | null;
  paymentMethodId: string | null;
  customerId: string | null;
  hasUpsell: boolean;
  purchaseLogged: boolean;
  baseAmount: number;
  upsellAmount: number;
};

type OrderContextValue = OrderState & {
  setContact: (contact: Partial<ContactInfo>) => void;
  setShipping: (shipping: Partial<ShippingInfo>) => void;
  setPaymentDetails: (details: {
    paymentIntentId?: string | null;
    paymentMethodId?: string | null;
    customerId?: string | null;
  }) => void;
  acceptUpsell: () => void;
  markPurchaseLogged: () => void;
  resetOrder: () => void;
  totalAmount: number;
};

const STORAGE_KEY = "vsl-funnel-order";

const defaultContact: ContactInfo = {
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
};

const defaultShipping: ShippingInfo = {
  address1: "",
  address2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "United States",
};

function createOrderId() {
  const fragment = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8).toUpperCase() : Math.random().toString(36).slice(2, 10).toUpperCase();
  return `VSL-${fragment}`;
}

function createInitialState(): OrderState {
  if (typeof window === "undefined") {
    return {
      orderId: createOrderId(),
      contact: defaultContact,
      shipping: defaultShipping,
      paymentIntentId: null,
      paymentMethodId: null,
      customerId: null,
      hasUpsell: false,
      purchaseLogged: false,
      baseAmount: 129,
      upsellAmount: 39,
    };
  }

  const persisted = window.sessionStorage.getItem(STORAGE_KEY);
  if (persisted) {
    try {
      const parsed = JSON.parse(persisted) as Partial<OrderState>;
      return {
        orderId: parsed.orderId || createOrderId(),
        contact: parsed.contact ?? defaultContact,
        shipping: parsed.shipping ?? defaultShipping,
        paymentIntentId: parsed.paymentIntentId ?? null,
        paymentMethodId: parsed.paymentMethodId ?? null,
        customerId: parsed.customerId ?? null,
        hasUpsell: parsed.hasUpsell ?? false,
        purchaseLogged: parsed.purchaseLogged ?? false,
        baseAmount: parsed.baseAmount ?? 129,
        upsellAmount: parsed.upsellAmount ?? 39,
      };
    } catch {
      // Fall through to a clean state if the session payload was malformed.
    }
  }

  return {
    orderId: createOrderId(),
    contact: defaultContact,
    shipping: defaultShipping,
    paymentIntentId: null,
    paymentMethodId: null,
    customerId: null,
    hasUpsell: false,
    purchaseLogged: false,
    baseAmount: 129,
    upsellAmount: 39,
  };
}

const OrderContext = createContext<OrderContextValue | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OrderState>(createInitialState);

  useEffect(() => {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<OrderContextValue>(() => {
    const totalAmount = state.baseAmount + (state.hasUpsell ? state.upsellAmount : 0);

    return {
      ...state,
      totalAmount,
      setContact: (contact) => setState((current) => ({ ...current, contact: { ...current.contact, ...contact } })),
      setShipping: (shipping) => setState((current) => ({ ...current, shipping: { ...current.shipping, ...shipping } })),
      setPaymentDetails: (details) =>
        setState((current) => ({
          ...current,
          paymentIntentId: details.paymentIntentId ?? current.paymentIntentId,
          paymentMethodId: details.paymentMethodId ?? current.paymentMethodId,
          customerId: details.customerId ?? current.customerId,
        })),
      acceptUpsell: () => setState((current) => ({ ...current, hasUpsell: true })),
      markPurchaseLogged: () => setState((current) => ({ ...current, purchaseLogged: true })),
      resetOrder: () =>
        setState({
          orderId: createOrderId(),
          contact: defaultContact,
          shipping: defaultShipping,
          paymentIntentId: null,
          paymentMethodId: null,
          customerId: null,
          hasUpsell: false,
          purchaseLogged: false,
          baseAmount: 129,
          upsellAmount: 39,
        }),
    };
  }, [state]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error("useOrder must be used within an OrderProvider");
  }

  return context;
}
