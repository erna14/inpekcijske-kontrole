package com.example.inspections.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.inspections.dto.product.ProductRequest;
import com.example.inspections.dto.product.ProductResponse;
import com.example.inspections.entity.Product;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.exception.ResourceNotFoundException;
import com.example.inspections.mapper.ProductMapper;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.repository.ProductRepository;
import com.example.inspections.service.impl.ProductServiceImpl;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private InspectionControlRepository inspectionControlRepository;
    @Mock
    private ProductMapper productMapper;

    private ProductServiceImpl productService;

    @BeforeEach
    void setUp() {
        productService = new ProductServiceImpl(productRepository, inspectionControlRepository, productMapper);
    }

    @Test
    void findByIdThrowsWhenMissing() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.findById(99L))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("Product")
            .hasMessageContaining("99");
    }

    @Test
    void createPersistsAndReturnsResponse() {
        ProductRequest request = sampleRequest();
        Product entity = new Product();
        entity.setId(1L);
        ProductResponse response = new ProductResponse(1L, "Milk", "Foods", null, "BA", null, null, null);

        when(productMapper.toEntity(request)).thenReturn(entity);
        when(productRepository.save(entity)).thenReturn(entity);
        when(productMapper.toResponse(entity)).thenReturn(response);

        assertThat(productService.create(request).id()).isEqualTo(1L);
    }

    @Test
    void deleteRejectedWhenReferencedByControls() {
        Product product = new Product();
        product.setId(5L);
        when(productRepository.findById(5L)).thenReturn(Optional.of(product));
        when(inspectionControlRepository.existsByProductId(5L)).thenReturn(true);

        assertThatThrownBy(() -> productService.delete(5L))
            .isInstanceOf(BusinessRuleException.class)
            .hasMessageContaining("referenced");

        verify(productRepository, never()).delete(any(Product.class));
    }

    @Test
    void deleteSucceedsWhenNotReferenced() {
        Product product = new Product();
        product.setId(5L);
        when(productRepository.findById(5L)).thenReturn(Optional.of(product));
        when(inspectionControlRepository.existsByProductId(5L)).thenReturn(false);

        productService.delete(5L);

        verify(productRepository).delete(product);
    }

    private static ProductRequest sampleRequest() {
        return new ProductRequest("Milk", "Foods", null, "BA", null);
    }
}
