package com.example.inspections.mapper;

import com.example.inspections.dto.product.ProductRequest;
import com.example.inspections.dto.product.ProductResponse;
import com.example.inspections.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public Product toEntity(ProductRequest request) {
        Product product = new Product();
        apply(product, request);
        return product;
    }

    public void apply(Product product, ProductRequest request) {
        product.setName(request.name());
        product.setManufacturer(request.manufacturer());
        product.setSerialNumber(request.serialNumber());
        product.setCountryOfOrigin(request.countryOfOrigin());
        product.setDescription(request.description());
    }

    public ProductResponse toResponse(Product product) {
        return new ProductResponse(
            product.getId(),
            product.getName(),
            product.getManufacturer(),
            product.getSerialNumber(),
            product.getCountryOfOrigin(),
            product.getDescription(),
            product.getCreatedAt(),
            product.getUpdatedAt()
        );
    }
}
