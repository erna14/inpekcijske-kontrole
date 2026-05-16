package com.example.inspections.dto.product;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProductRequest(
    @NotBlank @Size(max = 150) String name,
    @NotBlank @Size(max = 150) String manufacturer,
    @Size(max = 100) String serialNumber,
    @NotBlank @Size(max = 100) String countryOfOrigin,
    @Size(max = 2000) String description
) {
}
