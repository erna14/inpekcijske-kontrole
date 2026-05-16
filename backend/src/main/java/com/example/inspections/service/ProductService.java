package com.example.inspections.service;

import com.example.inspections.dto.product.ProductListRequest;
import com.example.inspections.dto.product.ProductRequest;
import com.example.inspections.dto.product.ProductResponse;
import org.springframework.data.domain.Page;

public interface ProductService {
    Page<ProductResponse> findAll(ProductListRequest request);
    ProductResponse findById(Long id);
    ProductResponse create(ProductRequest request);
    ProductResponse update(Long id, ProductRequest request);
    void delete(Long id);
}
