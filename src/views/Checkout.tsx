"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { SEOHead } from "@/components/SEOHead";
import { PaymentMethods } from "@/components/PaymentMethods";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { QuotationRequiredNotice } from "@/components/checkout/QuotationRequiredNotice";
import { formatINR, GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { INSTALLATION, deliveryEstimate } from "@/data/shippingZones";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Lock, Truck, User as UserIcon } from "lucide-react";

const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

// The subset of the Razorpay Checkout API we use. Typed locally because we deliberately
// do NOT install the razorpay npm package (no install step, no supply-chain dependency).
interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

/** Load checkout.js once, on demand. Resolves false if it cannot load (offline, CSP, adblock). */
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/** Policy links must be reachable from inside the purchase flow — GMC requires it. */
const POLICY_LINKS = [
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/shipping", label: "Shipping & Delivery" },
  { href: "/payment-policy", label: "Payment Policy" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
];

export default function CheckoutPage() {
  const { items, clearCart, isLoading: cartLoading, hydrated } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [wantsInstallation, setWantsInstallation] = useState(false);
  // Set once the payment is verified — drives the public order-confirmation screen. A guest has
  // no /my-account/orders to land on, so success must be shown here, on this same route.
  const [placed, setPlaced] = useState<{ orderNumber: string; email: string; amount: number } | null>(null);
  const [form, setForm] = useState({
    // Guest contact — collected only when logged out. Logged-in orders use the account/profile.
    name: "", email: "", phone: "",
    address_line1: "", address_line2: "", city: "", state: "", pincode: "", notes: "",
  });

  // Guest contact details are OPTIONAL — direct pay. Razorpay's own modal collects
  // phone/email when these are blank, so nothing here gates the Pay button. When filled,
  // they flow into the order payload and the Razorpay prefill exactly as before. The
  // validity checks below drive soft format hints only — they never block payment.
  const isGuest = !user;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const phoneValid = /^\d{10}$/.test(form.phone.trim());

  // The single source of order maths — the very same function the server re-runs before
  // charging. What is rendered below is exactly what Razorpay will be asked for.
  const totals = useMemo(
    () => computeTotals({
      items: items.map((i) => ({ productId: i.product_id, quantity: i.quantity, name: i.product?.name })),
      pincode: form.pincode,
      wantsInstallation,
    }),
    [items, form.pincode, wantsInstallation],
  );

  // The field is already digits-only and capped at 6 by handleChange, so "no zone" means
  // one of exactly two things: still half-typed, or a well-formed pincode we cannot serve.
  // They read very differently to a customer, so never show the same message for both.
  const pincode = form.pincode.trim();
  const pincodeEntered = pincode.length > 0;
  const pincodeIncomplete = pincodeEntered && pincode.length < 6;
  const pincodeUnserviceable = pincode.length === 6 && totals.zone === null;
  const eta = totals.zone ? deliveryEstimate(totals.zone) : null;

  /* Send a genuinely-empty cart back to /cart — but only once the cart has actually been
   * read. This used to be a render-time `router.push` gated on `items.length === 0` alone,
   * which broke the anonymous flow twice over:
   *   • a guest cart lives in localStorage and loads AFTER mount, so items is always []
   *     on the first client render — every direct /checkout visit bounced to /cart even
   *     with a full cart. Google Merchant Center's purchase check fails exactly here.
   *   • during SSR the push executed on the server (`location is not defined` in the
   *     server log on every cold /checkout hit).
   * `hydrated` is CartContext's "first load completed" signal; `placed` guards the
   * post-payment confirmation, whose cart is legitimately empty after clearCart(). */
  useEffect(() => {
    if (hydrated && !cartLoading && items.length === 0 && !placed) router.push("/cart");
  }, [hydrated, cartLoading, items.length, placed, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // Keep the pincode field to digits only, max 6 — it is the key to the whole freight table.
    // The phone field is digits only, max 10 — a 10-digit Indian mobile number.
    const next =
      name === "pincode" ? value.replace(/\D/g, "").slice(0, 6)
      : name === "phone" ? value.replace(/\D/g, "").slice(0, 10)
      : value;
    setForm(prev => ({ ...prev, [name]: next }));
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totals.payable || loading) return;
    // Belt-and-braces on top of the inputs' native `required`/`pattern` validation:
    // a guest order must carry a real name, email and 10-digit phone (owner decision).
    // Signed-in users are identified by their account instead.
    if (isGuest && (!form.name.trim() || !emailValid || !phoneValid)) {
      toast({
        title: "Contact details needed",
        description: "Please fill your full name, a valid email and a 10-digit mobile number before paying.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);

    try {
      // 1. The server recomputes the amount from the catalog and creates the Razorpay order.
      //    We NEVER send prices — only the pincode + installation flag (and, for a guest, the
      //    product ids + quantities, which the server re-prices from the catalog so a tampered
      //    guest cart cannot change what is charged). A logged-in order reads the DB cart.
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pincode: form.pincode,
          wantsInstallation,
          address_line1: form.address_line1,
          address_line2: form.address_line2,
          city: form.city,
          state: form.state,
          notes: form.notes,
          ...(isGuest
            ? {
                items: items.map((i) => ({ productId: i.product_id, quantity: i.quantity })),
                customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
              }
            : {}),
        }),
      });

      const created = await res.json();
      if (!res.ok) throw new Error(created?.error || "Could not start the payment.");

      // 2. Razorpay Checkout.
      const ready = await loadRazorpayScript();
      if (!ready || !window.Razorpay) {
        throw new Error("Could not load the payment gateway. Please disable any ad blocker and try again.");
      }

      const razorpay = new window.Razorpay({
        key: created.keyId,
        amount: created.amount,
        currency: created.currency,
        order_id: created.razorpayOrderId,
        name: "Portable Office Cabin",
        description: `Order ${created.orderNumber}`,
        prefill: {
          name: user ? "" : form.name,
          email: user?.email ?? form.email,
          contact: user ? "" : form.phone,
        },
        notes: { order_number: created.orderNumber },
        theme: { color: "#0f172a" },
        // 3. Razorpay hands the browser a signature. It proves nothing until the SERVER
        //    verifies it — the order stays `pending` until /verify says otherwise.
        handler: async (response: RazorpayHandlerResponse) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...response, orderId: created.orderId }),
            });
            const verified = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verified?.error || "Payment could not be verified.");

            toast({
              title: "Payment successful",
              description: `Order ${verified.orderNumber} is confirmed. We will be in touch with your dispatch schedule.`,
            });
            // The cart has become an order. The server already cleared a logged-in DB cart; this
            // clears the guest localStorage cart (and syncs local state either way).
            clearCart();
            // Show the confirmation on THIS route — a guest has no /my-account/orders to visit.
            setPlaced({
              orderNumber: verified.orderNumber,
              email: user?.email ?? form.email,
              amount: totals.grandTotal,
            });
            setLoading(false);
          } catch (err) {
            toast({
              title: "Payment taken, confirmation pending",
              description: err instanceof Error ? err.message : "Please contact us with your payment reference.",
              variant: "destructive",
            });
            setLoading(false);
          }
        },
        modal: {
          // The customer closed the modal without paying. The order row stays `pending`.
          ondismiss: () => setLoading(false),
        },
      });

      razorpay.on("payment.failed", (response) => {
        toast({
          title: "Payment failed",
          description: response?.error?.description || "Your payment was not completed. You have not been charged.",
          variant: "destructive",
        });
        setLoading(false);
      });

      razorpay.open();
    } catch (err) {
      toast({
        title: "Could not start payment",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  // ── Order placed — the public confirmation screen (works for guest AND logged-in). ──────
  if (placed) {
    return (
      <Layout>
        <SEOHead title="Order Confirmed | Portable Office Cabin" description="Your order has been placed successfully." />
        <section className="section-padding">
          <div className="container-custom max-w-xl text-center">
            <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-11 w-11 text-accent" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-3">Payment successful</h1>
            <p className="text-muted-foreground mb-6">
              Thank you — your order is confirmed and paid in full.
            </p>
            <div className="bg-card rounded-xl border border-border/50 p-6 text-left space-y-3 mb-8">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order reference</span>
                <span className="font-display font-bold text-foreground">{placed.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount paid</span>
                <span className="font-semibold text-accent">{formatINR(placed.amount)}</span>
              </div>
              <p className="text-sm text-muted-foreground pt-2 border-t border-border leading-relaxed">
                {/* Contact details are optional at direct-pay checkout, so a guest may have no
                    email on the order form — only promise a confirmation email when we have one. */}
                {placed.email.trim().length > 0 && (
                  <>A confirmation has been sent to <strong className="text-foreground">{placed.email}</strong>. </>
                )}
                Please keep your order reference — quote it in any correspondence. Our team will be in touch with
                your dispatch schedule.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {user ? (
                <Button variant="accent" size="lg" asChild>
                  <Link href="/my-account/orders">View My Orders</Link>
                </Button>
              ) : (
                <Button variant="accent" size="lg" asChild>
                  <Link href="/register">Create an account to track this order</Link>
                </Button>
              )}
              <Button variant="outline" size="lg" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  /* Before hydration, or while the redirect-to-cart effect is in flight, hold a neutral
   * loading shell. NEVER a login prompt and NEVER a premature redirect: an anonymous
   * customer landing here with a guest cart must reach the form the moment it loads. */
  if (!hydrated || items.length === 0) {
    return (
      <Layout>
        <SEOHead title="Checkout | Portable Office Cabin" description="Complete your purchase securely." />
        <section className="section-padding">
          <div className="container-custom max-w-4xl text-center py-16">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">Loading your checkout…</p>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead title="Checkout | Portable Office Cabin" description="Complete your purchase securely." />

      {/* Consistent band with Cart and My Account. Guest checkout is unaffected — this is
          presentation only and adds no auth requirement. */}
      <PageHero
        breadcrumbs={[{ name: "Home", href: "/" }, { name: "Cart", href: "/cart" }, { name: "Checkout" }]}
        title="Checkout"
        size="compact"
      />

      <section className="section-padding">
        <div className="container-custom max-w-4xl">
          <form onSubmit={handlePay}>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {/* Contact details — GUESTS ONLY, and OPTIONAL. Logged-in buyers already have an
                    account, so we never re-ask. Every field here is optional (direct pay): the
                    secure payment window collects phone/email itself when these are blank. We ask
                    ONLY what helps deliver and confirm the order — no company name, GSTIN or
                    business registration. Checking out as a guest is the default; signing in is an
                    optional shortcut. */}
                {isGuest && (
                  <div className="bg-card rounded-xl border border-border/50 p-6">
                    <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                      <h2 className="font-display font-semibold text-lg flex items-center gap-2">
                        <UserIcon className="h-5 w-5 text-accent" /> Your Contact Details
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Have an account?{" "}
                        <Link href="/login" className="text-accent underline font-medium">Sign in</Link>{" "}
                        or{" "}
                        <Link href="/register" className="text-accent underline font-medium">create one</Link>{" "}
                        <span className="text-muted-foreground">(optional — your cart is kept)</span>
                      </p>
                    </div>
                    {/* Name, email and phone are REQUIRED (owner decision, Aug 2026) — the order
                        confirmation, invoice and delivery coordination all need a reachable
                        customer. Guest checkout itself stays: no account, no login — required
                        fields do not mean a required sign-in. */}
                    <p className="text-sm text-muted-foreground mb-4">
                      You can check out as a guest — no account needed. We use these details to send
                      your order confirmation and coordinate delivery.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input id="name" name="name" value={form.name} onChange={handleChange} required autoComplete="name" className="mt-1.5" />
                      </div>
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" inputMode="email" placeholder="you@example.com" className="mt-1.5" />
                        {form.email.length > 0 && !emailValid && (
                          <p className="mt-1.5 text-xs text-destructive">Enter a valid email address.</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone *</Label>
                        <Input id="phone" name="phone" value={form.phone} onChange={handleChange} required pattern="[0-9]{10}" title="10-digit mobile number" autoComplete="tel" inputMode="numeric" placeholder="10-digit mobile number" className="mt-1.5" />
                        {form.phone.length > 0 && !phoneValid && (
                          <p className="mt-1.5 text-xs text-destructive">Enter a 10-digit mobile number.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Delivery address */}
                <div className="bg-card rounded-xl border border-border/50 p-6">
                  <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-accent" /> Delivery Address
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Label htmlFor="address_line1">Address Line 1 (Optional)</Label>
                      <Input id="address_line1" name="address_line1" value={form.address_line1} onChange={handleChange} className="mt-1.5" />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="address_line2">Address Line 2</Label>
                      <Input id="address_line2" name="address_line2" value={form.address_line2} onChange={handleChange} className="mt-1.5" />
                    </div>
                    <div>
                      <Label htmlFor="city">City (Optional)</Label>
                      <Input id="city" name="city" value={form.city} onChange={handleChange} className="mt-1.5" />
                    </div>
                    <div>
                      <Label htmlFor="state">State (Optional)</Label>
                      <Input id="state" name="state" value={form.state} onChange={handleChange} className="mt-1.5" />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="pincode">Pincode *</Label>
                      <Input
                        id="pincode"
                        name="pincode"
                        value={form.pincode}
                        onChange={handleChange}
                        required
                        inputMode="numeric"
                        placeholder="6-digit pincode"
                        aria-describedby="pincode-help"
                        className="mt-1.5"
                      />

                      {/* Freight is resolved live from the pincode, so the customer sees the
                          real transport cost BEFORE paying — never a surprise at the end. */}
                      <div id="pincode-help" className="mt-2 text-sm">
                        {!pincodeEntered && (
                          <p className="text-muted-foreground">Enter a pincode to see delivery charges and estimated delivery time.</p>
                        )}
                        {pincodeIncomplete && (
                          <p className="text-muted-foreground flex items-start gap-1.5">
                            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                            Enter all 6 digits of your delivery pincode to see your transport charge
                            and delivery window. Payment cannot be taken until we know where the unit
                            is going.
                          </p>
                        )}
                        {pincodeUnserviceable && (
                          <p className="text-destructive flex items-start gap-1.5">
                            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                            We could not work out a transport charge for that pincode. Please check it,
                            or <Link href="/contact" className="underline font-semibold">contact us</Link> and
                            we will quote transport for your site.
                          </p>
                        )}
                        {totals.zone && eta && (
                          <p className="text-foreground flex items-start gap-1.5">
                            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-accent" />
                            <span>
                              <strong className="font-semibold">{totals.zone.name}</strong> —{" "}
                              {totals.zone.rate === 0 ? (
                                <span className="text-accent font-semibold">Free delivery</span>
                              ) : (
                                <span>transport {formatINR(totals.zone.rate)}</span>
                              )}
                              . Estimated delivery {eta.min}–{eta.max} working days from payment.
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Installation — a separate, optional line item. Never bundled into freight. */}
                <div className="bg-card rounded-xl border border-border/50 p-6">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="installation"
                      checked={wantsInstallation}
                      onCheckedChange={(checked) => setWantsInstallation(checked === true)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label htmlFor="installation" className="text-base font-semibold cursor-pointer">
                        Add {INSTALLATION.label} — {formatINR(INSTALLATION.rate)}
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{INSTALLATION.description}</p>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="bg-card rounded-xl border border-border/50 p-6">
                  <Label htmlFor="notes">Delivery Notes (Optional)</Label>
                  <Textarea id="notes" name="notes" value={form.notes} onChange={handleChange} placeholder="Site access, preferred delivery window, contact person on site..." className="mt-1.5" rows={3} />
                </div>

                {/* The methods we genuinely accept, shown BEFORE the customer commits to pay.
                    Rendered from the shared component — the one and only list of payment
                    methods on this site — so the checkout can never drift out of step with
                    the footer, or with what the Razorpay gateway actually takes. */}
                <PaymentMethods variant="checkout" />
              </div>

              {/* Order summary */}
              <div>
                <div className="bg-card rounded-xl border border-border/50 p-6 sticky top-24">
                  <h2 className="font-display font-semibold text-lg mb-4">Order Summary</h2>

                  <div className="space-y-3 mb-4">
                    {/* grid-cols-[minmax(0,1fr)_auto], NOT flex — truncate only ellipsizes once
                        its box is constrained, but nothing constrained it: in intrinsic (min-
                        content) sizing the nowrap product name counts at full width, and
                        min-width can only RAISE a contribution, never cap it, so as a flex row
                        this name propagated ~347px of min-content up through the card and held
                        the whole checkout wider than a small phone. A minmax(0,1fr) track's
                        minimum genuinely is 0, so the name column shrinks and the ellipsis
                        finally engages; the auto column keeps the price hugged to the right
                        edge exactly as justify-between did. */}
                    {totals.lines.map(line => (
                      <div key={line.productId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm">
                        <span className="text-muted-foreground truncate">{line.name} × {line.quantity}</span>
                        <span className="font-medium text-right">{formatINR(line.lineTotal)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border pt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Items (incl. {GST_PERCENT_LABEL} GST)</span>
                      <span className="font-medium">{formatINR(totals.itemsSubtotal)}</span>
                    </div>

                    {/* Same minmax(0,1fr) grid as the line items above — a long zone name
                        must not set the card's minimum width either. */}
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                      <span className="text-muted-foreground truncate">
                        {totals.zone ? `Transport (${totals.zone.name})` : "Transport"}
                      </span>
                      <span className="font-medium text-right">
                        {totals.shipping === null
                          ? <span className="text-muted-foreground">Enter pincode</span>
                          : totals.shipping === 0
                            ? <span className="text-accent">Free</span>
                            : formatINR(totals.shipping)}
                      </span>
                    </div>

                    {totals.installation > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Installation (optional)</span>
                        <span className="font-medium">{formatINR(totals.installation)}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-border mt-4 pt-4">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>TOTAL PAYABLE</span>
                      <span className="text-accent font-display">
                        {totals.shipping === null ? "—" : formatINR(totals.grandTotal)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      All prices include {GST_PERCENT_LABEL} GST. This is the final amount payable.
                    </p>
                    {/* These products are sold at full payment only. There is deliberately no
                        advance / token / part-payment option anywhere in this flow — say so,
                        so nobody arrives at the gateway expecting to pay a deposit. */}
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                      Full payment only — we do not take booking tokens or part payments on these
                      products.
                    </p>
                  </div>

                  {/* A quote-only product is in the cart (added before CartContext refused
                      them). It has no payable price, so say so plainly instead of leaving a
                      disabled "Pay" button with no explanation. The server refuses it too. */}
                  {totals.skipped.length > 0 && (
                    <div className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 p-3 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
                      <p className="text-xs text-destructive leading-relaxed">
                        Your cart contains a made-to-order product that cannot be bought online.
                        Please <Link href="/cart" className="underline font-semibold">remove it from your cart</Link> and{" "}
                        <Link href="/contact" className="underline font-semibold">request a quote</Link> for it instead.
                      </p>
                    </div>
                  )}

                  {/* Override the accent variant's offset drop-shadow (0 10px 30px -10px …) with a
                      CENTERED glow. The default shadow is pushed 10px down, so on this dark summary
                      card the orange halo bunches under the button and reads as a misaligned layer.
                      Zero vertical offset → an even halo all around the pill.
                      The override is `!`-important: tailwind-merge can't dedupe `shadow-accent`
                      (it reads the theme's `accent` token as a shadow COLOUR, not a box-shadow), so
                      without `!` both shadows would apply and CSS source order would decide. */}
                  {/* WRAP AT EVERY BREAKPOINT (protected spec: "long checkout button text must
                      wrap safely on mobile"): whitespace-normal + h-auto override the button
                      base's whitespace-nowrap and size-lg's fixed h-12; min-h-12 keeps the
                      normal 48px pill whenever the label fits on one line, and h-auto grows it
                      to two centred lines when it does not.
                      The earlier fix restored nowrap/h-12 at lg+ on the assumption the desktop
                      summary column always fits the label — but the label CONTAINS THE AMOUNT,
                      and a premium order ("Pay ₹16,52,000 securely") is wider than the desktop
                      summary column, so the text ran past the pill's rounded ends (the reported
                      defect). No breakpoint may pin nowrap: the amount is unbounded, the column
                      is not. px-5/py-3 + text-balance/leading-snug give the wrapped label an
                      even, readable break. */}
                  {/* A cabin sold online one per order, on its own (singleUnitOffers.ts), is in a
                      cart with something else or more than one of it. No Continue and no Pay:
                      the quotation route instead. totals.payable is false, so handlePay refuses
                      too, and so does the server. */}
                  {totals.quotationRequired ? (
                    <QuotationRequiredNotice
                      className="mt-6"
                      stacked
                      message={totals.quotationRequired}
                      rows={items.map((i) => ({ name: i.product?.name || "Product", quantity: i.quantity }))}
                    />
                  ) : totals.skipped.length === 0 && totals.shipping === null && !loading ? (
                    /* No valid pincode yet → no final total exists to charge. Owner decision:
                       instead of a disabled "Enter pincode to continue" pill, show an ACTIVE
                       "Continue" button that walks the customer to the pincode field. Payment
                       still cannot start before transport is known — the submit button below
                       only renders once shipping is resolved, and the server re-validates —
                       which is the Merchant Center requirement (shipping known before payment). */
                    <Button
                      type="button"
                      variant="accent"
                      size="lg"
                      className="w-full mt-6 h-auto min-h-12 px-5 py-3 whitespace-normal text-balance leading-snug !shadow-[0_0_24px_0_hsl(32_95%_52%/0.35)] hover:!shadow-[0_0_32px_2px_hsl(32_95%_52%/0.5)]"
                      onClick={() => {
                        const el = document.getElementById("pincode");
                        el?.scrollIntoView({ behavior: "smooth", block: "center" });
                        (el as HTMLInputElement | null)?.focus({ preventScroll: true });
                      }}
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="accent"
                      size="lg"
                      className="w-full mt-6 h-auto min-h-12 px-5 py-3 whitespace-normal text-balance leading-snug !shadow-[0_0_24px_0_hsl(32_95%_52%/0.35)] hover:!shadow-[0_0_32px_2px_hsl(32_95%_52%/0.5)]"
                      disabled={loading || !totals.payable}
                    >
                      {/* No mr-2: the Button base spaces icon↔label with gap-2; both together
                          doubled the gap and squeezed the wrapped label on narrow screens. */}
                      <Lock className="h-4 w-4" />
                      {loading
                        ? "Processing..."
                        : totals.skipped.length > 0
                          ? "Remove quote-only items to continue"
                          : `Pay ${formatINR(totals.grandTotal)} securely`}
                    </Button>
                  )}

                  {/* Do NOT re-list the payment methods here. They are rendered once, from
                      <PaymentMethods />, in the left-hand column above. Two lists drift. */}
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    Payment is processed securely by Razorpay. Your card and bank details are never
                    stored on this website.
                  </p>

                  {/* GMC requires the policies to be reachable from within the purchase flow. */}
                  <div className="border-t border-border mt-5 pt-4 flex flex-wrap gap-x-3 gap-y-1.5 justify-center">
                    {POLICY_LINKS.map(link => (
                      <Link key={link.href} href={link.href} className="text-xs text-muted-foreground hover:text-accent underline underline-offset-2">
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>
    </Layout>
  );
}
