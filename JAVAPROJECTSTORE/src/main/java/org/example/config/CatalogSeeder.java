package org.example.config;

import org.example.model.Product;
import org.example.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Configuration
public class CatalogSeeder {
    @Bean
    CommandLineRunner seedCatalog(ProductRepository products) {
        return args -> {
            List<Product> catalog = List.of(
                    product("Cricket Bats", "Cricket Bats", "A versatile cricket bat selected for practice and match play.", "8499.00", 12, "/images/cricket-bat.jpg"),
                    product("Batting Gloves", "Batting Equipment", "Padded batting gloves with a secure, comfortable fit.", "1899.00", 18, "/images/cricket-batting-gloves.jpg"),
                    product("Batting Pads", "Batting Equipment", "Protective batting pads with a contoured fit.", "2499.00", 14, "/images/cricket-pads.jpg"),
                    product("Cricket Helmets", "Protective Equipment", "A cricket helmet with a protective face grille.", "3299.00", 9, "/images/cricket-helmet.jpg"),
                    product("Abdominal Guards", "Protective Equipment", "A protective guard for batting practice and match play.", "499.00", 24, "/images/cricket-abdominal-guard.png"),
                    product("Thigh Guards", "Protective Equipment", "Padded thigh protection for the crease.", "1299.00", 15, "/images/cricket-thigh-guard.jpg"),
                    product("Arm Guards", "Protective Equipment", "Lightweight arm protection for batting.", "899.00", 16, "/images/cricket-gear-sandwich.jpg"),
                    product("Chest Guards", "Protective Equipment", "A padded chest guard for added batting protection.", "1599.00", 12, "/images/cricket-gear-sandwich.jpg"),
                    product("Red Leather Balls", "Cricket Balls", "A red leather cricket ball with a stitched seam.", "899.00", 35, "/images/cricket-ball.jpg"),
                    product("White Leather Balls", "Cricket Balls", "A white leather cricket ball for limited-overs play.", "899.00", 28, "/images/cricket-white-ball.jpg"),
                    product("Cricket Shoes", "Cricket Footwear", "Cricket footwear for training and match-day movement.", "4499.00", 10, "/images/cricket-shoes.jpg"),
                    product("Cricket Jerseys", "Cricket Clothing", "A breathable cricket jersey for training and match days.", "1299.00", 20, "/images/cricket-jersey.jpg"),
                    product("Trousers", "Cricket Clothing", "Comfortable cricket trousers for practice and matches.", "999.00", 18, "/images/cricket-shoes-jerseys.jpg"),
                    product("Tracksuits", "Cricket Clothing", "A warm-up tracksuit for travel and pre-match training.", "2999.00", 10, "/images/cricket-shoes-jerseys.jpg"),
                    product("Cricket Kit Bags", "Cricket Kit Bags", "Roomy storage for cricket equipment and match-day essentials.", "2799.00", 11, "/images/cricket-kit-bag.jpg"),
                    product("Wicketkeeping Gloves", "Wicketkeeping Equipment", "Wicketkeeping gloves designed for a secure catching grip.", "2799.00", 10, "/images/wicketkeeping-glove.jpg"),
                    product("Wicketkeeping Pads", "Wicketkeeping Equipment", "Lightweight pads made for wicketkeeping movement.", "2499.00", 9, "/images/wicketkeeping-pads.jpg"),
                    product("Stumps", "Training Equipment", "A set of cricket stumps for practice or match setup.", "499.00", 25, "/images/cricket-stumps-bails.jpg"),
                    product("Complete Cricket Kits", "Complete Cricket Kits", "A complete set of essential cricket equipment.", "14999.00", 6, "/images/cricket-kit.jpg")
            );

            Map<String, Product> existingByName = new HashMap<>();
            products.findAll().forEach(product -> existingByName.put(product.getName(), product));
            List<Product> productsToSave = new ArrayList<>();
            for (Product item : catalog) {
                Product existing = existingByName.get(item.getName());
                if (existing == null) {
                    productsToSave.add(item);
                } else {
                    existing.setCategory(item.getCategory());
                    existing.setDescription(item.getDescription());
                    existing.setPrice(item.getPrice());
                    existing.setImageUrl(item.getImageUrl());
                    productsToSave.add(existing);
                }
            }
            products.saveAll(productsToSave);
        };
    }

    private static Product product(String name, String category, String description, String price, int stock, String imageUrl) {
        return new Product(name, category, description, new BigDecimal(price), stock, imageUrl);
    }
}
