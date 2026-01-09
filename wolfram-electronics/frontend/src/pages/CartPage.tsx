import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./CartPage.css";

const formatPrice = (price: number, currency: string) =>
    `${price.toFixed(2)} ${currency}`;

const CartPage: React.FC = () => {
    const navigate = useNavigate();
    // console.log(navigate);
    const {
        items,
        removeItem,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
    } = useCart();

    // console.log(items.length);
    if (items.length === 0) {
        // console.log(items.length);
        return (
            <main className="cart-page">
                <div className="cart-header">
                    <h1>Shopping Cart</h1>
                </div>
                <div className="empty-cart">
                    <p>Your cart is empty</p>
                    <button
                        type="button"
                        className="continue-shopping-button"
                        onClick={() => navigate("/")}
                    >
                        Continue Shopping
                    </button>
                </div>
            </main>
        );
    }

    const totalPrice = getTotalPrice();
    // console.log(totalPrice);
    // console.log(getTotalPrice());
    const totalItems = getTotalItems();
    // console.log(totalItems);
    // console.log(getTotalItems());
    const currency = items[0]?.currency || "EUR";
    // console.log(currency);
    // console.log(items[0]?);
    // console.log(items[0]?.currency || "EUR");

    return (
        <main className="cart-page">
            <div className="cart-header">
                <h1>Shopping Cart</h1>
                <button
                    type="button"
                    className="clear-cart-button"
                    onClick={clearCart}
                >
                    Clear Cart
                </button>
            </div>

            <div className="cart-content">
                <div className="cart-items">
                    {items.map((item) => (
                        <div key={item.id} className="cart-item">
                            {item.imageUrl && (
                                <div
                                    className="cart-item-image"
                                    onClick={() => navigate(`/products/${item.id}`)}
                                >
                                    <img src={item.imageUrl} alt={item.imageAlt} />
                                </div>
                            )}

                            {/* Siia tuleb hiljem toote pilt lisada */}


                            <div className="cart-item-info">
                                <h3
                                    className="cart-item-name"
                                    onClick={() => navigate(`/products/${item.id}`)}
                                >
                                    {item.name}
                                </h3>
                                <div className="cart-item-price">
                                    {formatPrice(item.price, item.currency)}
                                </div>
                            </div>

                            <div className="cart-item-quantity">
                                <button
                                    type="button"
                                    className="quantity-button"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >
                                    −
                                </button>
                                <span className="quantity-value">{item.quantity}</span>
                                <button
                                    type="button"
                                    className="quantity-button"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    disabled={item.quantity >= item.stock}
                                >
                                    +
                                </button>
                            </div>

                            <div className="cart-item-total">
                                {formatPrice(item.price * item.quantity, item.currency)}
                            </div>

                            <button
                                type="button"
                                className="remove-item-button"
                                onClick={() => removeItem(item.id)}
                                aria-label="Remove item"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>

                <div className="cart-summary">
                    <h2>Order Summary</h2>
                    <div className="summary-row">
                        {/* <span>Items ({totalItems}):</span>
                        <span>{formatPrice(totalPrice, currency)}</span> */}
                        <span>Items:</span>
                        <span>{totalItems}</span>
                    </div>
                    <div className="summary-row total">
                        <span>Total:</span>
                        <span>{formatPrice(totalPrice, currency)}</span>
                    </div>
                    <button
                        type="button"
                        className="checkout-button"
                        onClick={() => {
                            // Should Implement checkout laters
                            alert("Checkout functionality coming soon!");
                        }}
                    >
                        Proceed to Checkout
                    </button>
                    <button
                        type="button"
                        className="continue-shopping-button"
                        onClick={() => navigate("/")}
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        </main>
    );
};

export default CartPage;



