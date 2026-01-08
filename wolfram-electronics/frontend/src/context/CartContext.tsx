// import React from "react";
import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export interface CartItem {
    id: number;
    name: string;
    price: number;
    currency: string;
    imageUrl: string | null;
    imageAlt: string;
    quantity: number;
    stock: number;
}

interface CartContextType {
    items: CartItem[];
    addItem: (item: Omit<CartItem, "quantity">) => void;
    removeItem: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void;
    getTotalPrice: () => number;
    getTotalItems: () => number;
    getItemQuantity: (id: number) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "wolfram-electronics-cart";

// manages the shopping cart state
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<CartItem[]>(() => {
        // Load from localStorage on initialization
        try {
            const stored = localStorage.getItem(CART_STORAGE_KEY);
            // console.log(stored);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (error) {
            // console.error(error);
            console.error("Failed to load cart from localStorage:", error);
        }
        return [];
    });

    // Save to localStorage whenever items change. If page refreshes or browser crashes, the items remain

    // useEffect(() => {
    //         localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    //         // console.log(JSON.stringify(items));
    // }, [items]);

    // Vaja on luua ka korralik "ERROR HANDLING". koos try ja catch kasutamisega




    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
            // console.log(JSON.stringify(items));
        } catch (error) {
            console.error("Failed to save cart to localStorage:", error);
        }
    }, [items]);

    // adds a product to the cart or increases its quantity if already present. The stock validation prevents overselling
    const addItem = (item: Omit<CartItem, "quantity">) => {
        setItems((prevItems) => {
            const existingItem = prevItems.find((i) => i.id === item.id);
            // console.log(existingItem);
            
            if (existingItem) {
                // If item already exists, increase quantity (But no exceeeeed  Stock))
                const newQuantity = Math.min(
                    existingItem.quantity + 1,
                    item.stock
                );
                return prevItems.map((i) =>
                    i.id === item.id
                        ? { ...i, quantity: newQuantity }
                        : i
                );
            } else {
                // Add new item with quantity 1
                return [...prevItems, { ...item, quantity: 1 }];
            }
        });
    };

    // removes product from cart. No refresh needed. Just press the - button
    const removeItem = (id: number) => {
        setItems((prevItems) => prevItems.filter((i) => i.id !== id));
    };

    // changes the number of a product in the cart, with stock validation. Just press the + button

    const updateQuantity = (id: number, quantity: number) => {
        if (quantity <= 0) {
            removeItem(id);
            return;
        }

        setItems((prevItems) => {
            return prevItems.map((item) => {
                if (item.id === id) {
                    // No allow quantity to exceed stock
                    const newQuantity = Math.min(quantity, item.stock);
                    return { ...item, quantity: newQuantity };
                }
                return item;
            });
        });
    };

    // removes all items from the cart, resetting it to empty state
    const clearCart = () => {
        // setItems(null);
        setItems([]);
        // console.log(prevItems);
    };

    // calculates the total cost of all items in the cart
    const getTotalPrice = (): number => {
        // console.log(items);
        return items.reduce((total, item) => total + item.price * item.quantity, 0);
    };

    // counts the total number of itemsin the cart. 
    const getTotalItems = (): number => {
        // console.log(items);
        return items.reduce((total, item) => total + item.quantity, 0);
    };

    // returns the number of specific product in the cart
    const getItemQuantity = (id: number): number => {
        const item = items.find((i) => i.id === id);
        // console.log(item);
        return item ? item.quantity : 0;
    };

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                getTotalPrice,
                getTotalItems,
                getItemQuantity,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

// enables any component in the application to access and modify the cart state. 
export const useCart = () => {
    // const context = useContext(null);
    const context = useContext(CartContext);
    // console.log(context);
    if (context === undefined) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
};















// export const useCart = () => {
//     // const context = useContext(null);
//     const context = useContext(CartContext);
//     // console.log(context);
//     return context;
// };