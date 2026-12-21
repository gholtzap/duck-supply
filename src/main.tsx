import { StrictMode, useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  applyCoupon,
  emptyCart,
  maxQuantity,
  money,
  products,
  setQuantity,
  totals,
  type Cart,
} from "./cart";
import { Duck } from "./duck";
import "./style.css";

const storageKey = "duck-supply-cart";

function savedCart(): Cart {
  try {
    const cart = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
    return cart?.quantities && Array.isArray(cart.coupons) ? cart : emptyCart;
  } catch {
    return emptyCart;
  }
}

function Store() {
  const [cart, setCart] = useState(savedCart);
  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [charged, setCharged] = useState<number>();
  const { subtotal, discount, total } = totals(cart);
  const items = products.filter((product) => cart.quantities[product.id]);

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(cart));
  }, [cart]);

  const change = (id: string, quantity: number) => {
    setCharged(undefined);
    setCart(setQuantity(cart, id, quantity));
  };

  const submitCoupon = (event: FormEvent) => {
    event.preventDefault();
    try {
      setCart(applyCoupon(cart, code));
      setCouponError("");
    } catch (error) {
      setCouponError((error as Error).message);
    }
  };

  const placeOrder = () => {
    setCharged(total);
    setCart(emptyCart);
    setCode("");
    setCouponError("");
  };

  return (
    <>
      <header>
        <img src="/duck.svg" alt="" width="32" height="29" />
        <h1>Duck Supply</h1>
        <p className="offer">
          $50 off with code <strong>DUCK50</strong>
        </p>
      </header>
      <main>
        <section className="products" aria-label="Ducks">
          {products.map((product) => {
            const quantity = cart.quantities[product.id] ?? 0;
            return (
              <article key={product.id}>
                <div
                  className="picture"
                  style={{ background: product.backdrop }}
                >
                  <Duck product={product} />
                </div>
                <div className="line">
                  <h2>{product.name}</h2>
                  <span>{money(product.cents)}</span>
                </div>
                <p>{product.detail}</p>
                <button
                  type="button"
                  disabled={quantity >= maxQuantity}
                  aria-label={`Add to cart: ${product.name}`}
                  onClick={() => change(product.id, quantity + 1)}
                >
                  Add to cart
                </button>
              </article>
            );
          })}
        </section>

        <section className="cart" aria-labelledby="cart-title">
          <h2 id="cart-title">Your cart</h2>
          {charged !== undefined ? (
            <div role="status">
              <p className="placed">Order placed</p>
              <div className="line total">
                <span>Charged to your card</span>
                <span>{money(charged)}</span>
              </div>
            </div>
          ) : !items.length ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              <ul>
                {items.map((product) => {
                  const quantity = cart.quantities[product.id] ?? 0;
                  return (
                    <li key={product.id}>
                      <div
                        className="thumb"
                        style={{ background: product.backdrop }}
                      >
                        <Duck product={product} />
                      </div>
                      <div className="item">
                        <span>{product.name}</span>
                        <label>
                          Qty
                          <select
                            aria-label={`${product.name} quantity`}
                            value={quantity}
                            onChange={(event) =>
                              change(product.id, Number(event.target.value))
                            }
                          >
                            {Array.from({ length: maxQuantity }, (_, i) => (
                              <option key={i + 1}>{i + 1}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="amount">
                        <span>{money(product.cents * quantity)}</span>
                        <button
                          type="button"
                          className="quiet"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => change(product.id, 0)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <form onSubmit={submitCoupon}>
                <label htmlFor="coupon">Coupon code</label>
                <div className="coupon">
                  <input
                    id="coupon"
                    value={code}
                    autoComplete="off"
                    required
                    aria-describedby="coupon-note"
                    aria-invalid={Boolean(couponError)}
                    onChange={(event) => setCode(event.target.value)}
                  />
                  <button type="submit">Apply</button>
                </div>
                <p id="coupon-note" className={couponError ? "error" : ""}>
                  {couponError || "One coupon per order."}
                </p>
              </form>

              <div className="summary" aria-live="polite">
                <div className="line">
                  <span>Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="line discount">
                    <span>Coupon DUCK50</span>
                    <span>{money(-discount)}</span>
                  </div>
                )}
                <div className="line total">
                  <span>Total</span>
                  <span data-testid="total">{money(total)}</span>
                </div>
              </div>
              <button type="button" className="primary" onClick={placeOrder}>
                Place order
              </button>
            </>
          )}
        </section>
      </main>
      <footer>Demo store. Nothing is sold or shipped.</footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Store />
  </StrictMode>,
);
