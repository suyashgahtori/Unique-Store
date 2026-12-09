package org.example.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record CheckoutRequest(
        @NotBlank String customerName,
        @NotBlank @Email String customerEmail,
        @NotNull PaymentMethod paymentMethod,
        String couponCode,
        @NotEmpty List<@Valid Item> items
) {
    public record Item(@NotNull Long productId, @Positive int quantity) {
    }
}
