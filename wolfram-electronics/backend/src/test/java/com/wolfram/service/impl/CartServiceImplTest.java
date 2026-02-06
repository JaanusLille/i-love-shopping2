package com.wolfram.service.impl;

import com.wolfram.dto.CartResponse;
import com.wolfram.dto.request.AddToCartRequest;
import com.wolfram.dto.request.UpdateCartItemRequest;
import com.wolfram.model.*;
import com.wolfram.repository.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceImplTest {

    @Mock private CartRepository cartRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private ProductRepository productRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private CartServiceImpl cartService;

    private User user;
    private Product product;
    private Cart cart;

    private static final Long USER_ID = 1L;
    private static final Long CART_ID = 1L;
    private static final Long PRODUCT_ID = 10L;
    private static final Long CART_ITEM_ID = 100L;

    @BeforeEach
    void init() {
        user = User.builder()
                .id(USER_ID)
                .email("test@example.ee")
                .firstName("Jaanus")
                .lastName("Tamm")
                .build();

        product = Product.builder()
                .id(PRODUCT_ID)
                .name("Näidis Toode")
                .priceCents(9999)
                .currency("EUR")
                .stock(5)
                .images(new ArrayList<>())
                .build();

        cart = Cart.builder()
                .id(CART_ID)
                .user(user)
                .items(new ArrayList<>())
                .build();
    }

    @Test
    void shouldAddNewProductToCart() {
        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(productRepository.findById(PRODUCT_ID)).thenReturn(Optional.of(product));
        when(cartItemRepository.findByCartAndProduct(cart, product)).thenReturn(Optional.empty());

        when(cartItemRepository.save(any())).thenAnswer(inv -> {
            CartItem item = inv.getArgument(0);
            item.setId(CART_ITEM_ID);
            return item;
        });

        when(cartRepository.save(any())).thenReturn(cart);
        when(cartRepository.findByUserIdWithItems(USER_ID)).thenReturn(Optional.of(cart));

        AddToCartRequest request = new AddToCartRequest(PRODUCT_ID, 2);
        CartResponse result = cartService.addItem(USER_ID, request);

        assertThat(result.items()).hasSize(1);
        assertThat(result.items().get(0).quantity()).isEqualTo(2);
    }

    @Test
    void shouldIncreaseQuantityIfProductAlreadyInCart() {
        CartItem item = CartItem.builder()
                .id(CART_ITEM_ID)
                .cart(cart)
                .product(product)
                .quantity(1)
                .build();
        cart.addItem(item);

        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(productRepository.findById(PRODUCT_ID)).thenReturn(Optional.of(product));
        when(cartItemRepository.findByCartAndProduct(cart, product)).thenReturn(Optional.of(item));
        when(cartRepository.save(any())).thenReturn(cart);
        when(cartRepository.findByUserIdWithItems(USER_ID)).thenReturn(Optional.of(cart));

        AddToCartRequest request = new AddToCartRequest(PRODUCT_ID, 3);
        CartResponse response = cartService.addItem(USER_ID, request);

        assertThat(response.items().get(0).quantity()).isEqualTo(4);
        verify(cartItemRepository).save(item);
    }

    @Test
    void shouldThrowIfStockExceededWhenAdding() {
        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(productRepository.findById(PRODUCT_ID)).thenReturn(Optional.of(product));
        when(cartItemRepository.findByCartAndProduct(cart, product)).thenReturn(Optional.empty());

        AddToCartRequest request = new AddToCartRequest(PRODUCT_ID, 10);

        assertThatThrownBy(() -> cartService.addItem(USER_ID, request))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void shouldUpdateItemQuantityIfValid() {
        CartItem item = CartItem.builder()
                .id(CART_ITEM_ID)
                .cart(cart)
                .product(product)
                .quantity(1)
                .build();
        cart.addItem(item);

        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findById(CART_ITEM_ID)).thenReturn(Optional.of(item));
        when(cartRepository.findByUserIdWithItems(USER_ID)).thenReturn(Optional.of(cart));

        CartResponse response = cartService.updateItem(USER_ID, CART_ITEM_ID, new UpdateCartItemRequest(3));

        assertThat(response.items().get(0).quantity()).isEqualTo(3);
    }

    @Test
    void shouldThrowWhenUpdatingItemBeyondStock() {
        CartItem item = CartItem.builder()
                .id(CART_ITEM_ID)
                .cart(cart)
                .product(product)
                .quantity(1)
                .build();
        cart.addItem(item);

        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findById(CART_ITEM_ID)).thenReturn(Optional.of(item));

        UpdateCartItemRequest request = new UpdateCartItemRequest(10);

        assertThatThrownBy(() -> cartService.updateItem(USER_ID, CART_ITEM_ID, request))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void shouldRemoveItemFromCart() {
        CartItem item = CartItem.builder()
                .id(CART_ITEM_ID)
                .cart(cart)
                .product(product)
                .quantity(1)
                .build();
        cart.addItem(item);

        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findById(CART_ITEM_ID)).thenReturn(Optional.of(item));
        when(cartRepository.findByUserIdWithItems(USER_ID)).thenReturn(Optional.of(cart));

        CartResponse response = cartService.removeItem(USER_ID, CART_ITEM_ID);

        verify(cartItemRepository).delete(item);
        assertThat(response.items()).isEmpty();
    }

    @Test
    void shouldThrowIfItemNotInUsersCart() {
        User otherUser = User.builder().id(99L).build();
        Cart otherCart = Cart.builder().id(2L).user(otherUser).items(new ArrayList<>()).build();
        CartItem item = CartItem.builder().id(CART_ITEM_ID).cart(otherCart).product(product).quantity(1).build();
        otherCart.addItem(item);

        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findById(CART_ITEM_ID)).thenReturn(Optional.of(item));

        assertThatThrownBy(() -> cartService.removeItem(USER_ID, CART_ITEM_ID))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void shouldClearCartItems() {
        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));

        cartService.clearCart(USER_ID);

        verify(cartItemRepository).deleteByCart(cart);
        verify(cartRepository).save(cart);
    }
}
