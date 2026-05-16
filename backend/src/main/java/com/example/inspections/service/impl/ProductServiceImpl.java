package com.example.inspections.service.impl;

import com.example.inspections.dto.product.ProductListRequest;
import com.example.inspections.dto.product.ProductRequest;
import com.example.inspections.dto.product.ProductResponse;
import com.example.inspections.entity.Product;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.exception.ResourceNotFoundException;
import com.example.inspections.mapper.ProductMapper;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.repository.ProductRepository;
import com.example.inspections.repository.specs.ProductSpecs;
import com.example.inspections.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final InspectionControlRepository inspectionControlRepository;
    private final ProductMapper productMapper;

    @Override
    @Transactional(readOnly = true)
    @Cacheable(
        value = "products",
        key = "#request",
        unless = "#request.hasSearch() || #request.hasFilters() || #request.page != 0 || #request.size > 500"
    )
    public Page<ProductResponse> findAll(ProductListRequest request) {
        return productRepository.findAll(ProductSpecs.matching(request), request.toPageable())
            .map(productMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        return productMapper.toResponse(getProductById(id));
    }

    @Override
    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse create(ProductRequest request) {
        Product product = productMapper.toEntity(request);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = getProductById(id);
        productMapper.apply(product, request);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public void delete(Long id) {
        Product product = getProductById(id);
        if (inspectionControlRepository.existsByProductId(id)) {
            throw new BusinessRuleException("Cannot delete product because it is referenced by inspection controls");
        }
        productRepository.delete(product);
    }

    private Product getProductById(Long id) {
        return productRepository.findById(id).orElseThrow(() -> ResourceNotFoundException.of("Product", id));
    }
}
