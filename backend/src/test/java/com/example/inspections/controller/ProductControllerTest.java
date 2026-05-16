package com.example.inspections.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.inspections.dto.product.ProductListRequest;
import com.example.inspections.dto.product.ProductResponse;
import com.example.inspections.service.ProductService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductService productService;

    @Test
    void getAllReturnsFlatDataArrayAndMetadata() throws Exception {
        ProductResponse product = new ProductResponse(1L, "Milk", "Foods", "MP-1", "BA", null, null, null);
        when(productService.findAll(any(ProductListRequest.class)))
            .thenReturn(new PageImpl<>(List.of(product), PageRequest.of(0, 20), 1));

        mockMvc.perform(get("/api/products"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data").isArray())
            .andExpect(jsonPath("$.data[0].id").value(1))
            .andExpect(jsonPath("$.data[0].name").value("Milk"))
            .andExpect(jsonPath("$.data[0].pageable").doesNotExist())
            .andExpect(jsonPath("$.metadata.currentPage").value(1))
            .andExpect(jsonPath("$.metadata.pageSize").value(20))
            .andExpect(jsonPath("$.metadata.totalItems").value(1))
            .andExpect(jsonPath("$.metadata.totalPages").value(1));
    }

    @Test
    void getAllBindsQueryParamsIntoListRequest() throws Exception {
        when(productService.findAll(any(ProductListRequest.class)))
            .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        mockMvc.perform(get("/api/products")
                .param("search", "milk")
                .param("page", "0")
                .param("size", "25")
                .param("sort", "name,desc"))
            .andExpect(status().isOk());

        ArgumentCaptor<ProductListRequest> captor = ArgumentCaptor.forClass(ProductListRequest.class);
        verify(productService).findAll(captor.capture());
        ProductListRequest captured = captor.getValue();

        org.assertj.core.api.Assertions.assertThat(captured.getSearch()).isEqualTo("milk");
        org.assertj.core.api.Assertions.assertThat(captured.getPage()).isZero();
        org.assertj.core.api.Assertions.assertThat(captured.getSize()).isEqualTo(25);
        org.assertj.core.api.Assertions.assertThat(captured.getSort()).isEqualTo("name,desc");
    }
}
