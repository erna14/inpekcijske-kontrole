package com.example.inspections.repository.specs;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.inspections.config.JpaConfig;
import com.example.inspections.dto.product.ProductListRequest;
import com.example.inspections.entity.Product;
import com.example.inspections.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

@DataJpaTest
@AutoConfigureTestDatabase
@Import(JpaConfig.class)
class ProductSpecsTest {

    @Autowired
    private ProductRepository productRepository;

    @BeforeEach
    void seed() {
        productRepository.deleteAll();
        productRepository.save(product("Milk Powder", "BH Foods", "MP-001", "Bosnia"));
        productRepository.save(product("Vitamin C", "Health Labs", "VC-001", "Germany"));
        productRepository.save(product("Olive Oil", "Mediterra", null, "Italy"));
    }

    @Test
    void searchIsCaseInsensitiveAndMatchesAcrossFields() {
        ProductListRequest request = new ProductListRequest();
        request.setSearch("MILK");

        Page<Product> page = productRepository.findAll(ProductSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent()).extracting(Product::getName).containsExactly("Milk Powder");
    }

    @Test
    void searchMatchesByManufacturer() {
        ProductListRequest request = new ProductListRequest();
        request.setSearch("health labs");

        Page<Product> page = productRepository.findAll(ProductSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent()).extracting(Product::getName).containsExactly("Vitamin C");
    }

    @Test
    void noSearchReturnsAll() {
        ProductListRequest request = new ProductListRequest();

        Page<Product> page = productRepository.findAll(ProductSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getTotalElements()).isEqualTo(3);
    }

    @Test
    void sortByNameDescAppliesViaPageable() {
        ProductListRequest request = new ProductListRequest();

        Page<Product> page = productRepository.findAll(
            ProductSpecs.matching(request),
            PageRequest.of(0, 20, Sort.by(Sort.Direction.DESC, "name"))
        );

        assertThat(page.getContent())
            .extracting(Product::getName)
            .containsExactly("Vitamin C", "Olive Oil", "Milk Powder");
    }

    private static Product product(String name, String manufacturer, String serialNumber, String country) {
        Product p = new Product();
        p.setName(name);
        p.setManufacturer(manufacturer);
        p.setSerialNumber(serialNumber);
        p.setCountryOfOrigin(country);
        return p;
    }
}
