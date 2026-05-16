package com.example.inspections.exception;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.inspections.dto.product.ProductRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.junit.jupiter.api.Test;

class GlobalExceptionHandlerTest {

    private final MockMvc mockMvc = MockMvcBuilders
        .standaloneSetup(new TestController())
        .setControllerAdvice(new GlobalExceptionHandler())
        .build();

    @Test
    void shouldReturnValidationErrorShape() throws Exception {
        mockMvc.perform(post("/test/validate")
                .contentType("application/json")
                .content("""
                    {
                      "name": "",
                      "manufacturer": "",
                      "countryOfOrigin": ""
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value("Validation failed"))
            .andExpect(jsonPath("$.errors").isArray());
    }

    @Test
    void shouldReturnBusinessRuleErrorShape() throws Exception {
        mockMvc.perform(get("/test/business"))
            .andExpect(status().isUnprocessableEntity())
            .andExpect(jsonPath("$.data").doesNotExist())
            .andExpect(jsonPath("$.errors[0]").value("business broken"));
    }

    @Test
    void shouldReturnNotFoundErrorShape() throws Exception {
        mockMvc.perform(get("/test/not-found"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.errors[0]").value("missing"));
    }

    @RestController
    @RequestMapping("/test")
    static class TestController {
        @PostMapping("/validate")
        ResponseEntity<Void> validate(@Valid @RequestBody ProductRequest request) {
            return ResponseEntity.ok().build();
        }

        @GetMapping("/business")
        ResponseEntity<Void> business() {
            throw new BusinessRuleException("business broken");
        }

        @GetMapping("/not-found")
        ResponseEntity<Void> notFound() {
            throw new ResourceNotFoundException("missing");
        }
    }
}
