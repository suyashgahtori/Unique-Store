package org.example.web;

import jakarta.validation.Valid;
import org.example.model.OrderItem;
import org.example.model.Product;
import org.example.model.StoreOrder;
import org.example.repository.ProductRepository;
import org.example.repository.StoreOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@RestController
@RequestMapping("/api")
public class StoreController {
    private static final String WELCOME_COUPON = "WELCOME10";
    private static final List<String> CATALOG_PRODUCT_NAMES = List.of(
            "Cricket Bats", "Batting Gloves", "Batting Pads", "Cricket Helmets", "Abdominal Guards",
            "Thigh Guards", "Arm Guards", "Chest Guards", "Red Leather Balls", "White Leather Balls",
            "Cricket Shoes", "Cricket Jerseys", "Trousers", "Tracksuits", "Cricket Kit Bags",
            "Wicketkeeping Gloves", "Wicketkeeping Pads", "Stumps", "Complete Cricket Kits");

    private final ProductRepository products;
    private final StoreOrderRepository orders;

    public StoreController(ProductRepository products, StoreOrderRepository orders) {
        this.products = products;
        this.orders = orders;
    }

    @GetMapping("/products")
    @Transactional(readOnly = true)
    public List<ProductView> getProducts() {
        return products.findAllByNameIn(CATALOG_PRODUCT_NAMES).stream()
                .sorted(Comparator.comparingInt(product -> CATALOG_PRODUCT_NAMES.indexOf(product.getName())))
                .map(ProductView::from).toList();
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public OrderView checkout(@Valid @RequestBody CheckoutRequest request) {
        String email = request.customerEmail().trim().toLowerCase(Locale.ROOT);
        Map<Long, Integer> quantities = request.items().stream().collect(
                java.util.stream.Collectors.toMap(CheckoutRequest.Item::productId,
                        CheckoutRequest.Item::quantity, Integer::sum, TreeMap::new));
        BigDecimal subtotal = BigDecimal.ZERO;
        var purchasedItems = new java.util.ArrayList<OrderItem>();

        for (var entry : quantities.entrySet()) {
            Product product = products.findByIdForUpdate(entry.getKey())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "A product in your cart is no longer available."));
            if (!CATALOG_PRODUCT_NAMES.contains(product.getName())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "A product in your cart is no longer available.");
            }
            if (product.getStock() < entry.getValue()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Not enough stock for " + product.getName() + ". Only " + product.getStock() + " left.");
            }
            product.setStock(product.getStock() - entry.getValue());
            subtotal = subtotal.add(product.getPrice().multiply(BigDecimal.valueOf(entry.getValue())));
            purchasedItems.add(new OrderItem(product.getId(), product.getName(), entry.getValue(), product.getPrice()));
        }

        String coupon = request.couponCode() == null ? "" : request.couponCode().trim().toUpperCase(Locale.ROOT);
        BigDecimal discount = BigDecimal.ZERO;
        if (!coupon.isEmpty()) {
            if (!WELCOME_COUPON.equals(coupon)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "That coupon code is not valid.");
            }
            if (orders.existsByCustomerEmailIgnoreCaseAndStatusNot(email, "CANCELLED")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "WELCOME10 is for first-time customers only.");
            }
            discount = subtotal.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        }

        StoreOrder order = new StoreOrder(request.customerName().trim(), email, request.paymentMethod(),
                subtotal, discount, subtotal.subtract(discount), coupon.isEmpty() ? null : coupon);
        purchasedItems.forEach(order::addItem);
        return OrderView.from(orders.save(order));
    }

    @GetMapping("/orders/{id}")
    @Transactional(readOnly = true)
    public OrderView getOrder(@PathVariable("id") Long id) {
        return orders.findById(id).map(OrderView::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found."));
    }

    @PostMapping("/orders/{id}/cancel")
    @Transactional
    public OrderView cancel(@PathVariable("id") Long id) {
        StoreOrder order = orders.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found."));
        if ("CANCELLED".equals(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This order has already been cancelled.");
        }
        for (OrderItem item : order.getItems()) {
            Product product = products.findByIdForUpdate(item.getProductId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "An ordered product is no longer in inventory."));
            product.setStock(product.getStock() + item.getQuantity());
        }
        order.setStatus("CANCELLED");
        return OrderView.from(orders.save(order));
    }

    public record ProductView(Long id, String name, String category, String description,
                              BigDecimal price, int stock, String imageUrl) {
        static ProductView from(Product product) {
            return new ProductView(product.getId(), product.getName(), product.getCategory(),
                    product.getDescription(), product.getPrice(), product.getStock(), product.getImageUrl());
        }
    }

    public record ItemView(Long productId, String productName, int quantity, BigDecimal unitPrice) {
        static ItemView from(OrderItem item) {
            return new ItemView(item.getProductId(), item.getProductName(), item.getQuantity(), item.getUnitPrice());
        }
    }

    public record OrderView(Long id, String customerName, String customerEmail, String paymentMethod,
                            String status, BigDecimal subtotal, BigDecimal discount, BigDecimal total,
                            String couponCode, java.time.Instant createdAt, List<ItemView> items) {
        static OrderView from(StoreOrder order) {
            return new OrderView(order.getId(), order.getCustomerName(), order.getCustomerEmail(),
                    order.getPaymentMethod().name(), order.getStatus(), order.getSubtotal(), order.getDiscount(),
                    order.getTotal(), order.getCouponCode(), order.getCreatedAt(),
                    order.getItems().stream().map(ItemView::from).toList());
        }
    }
}
