package com.example.inspections.dto.product;

import java.time.OffsetDateTime;

public record ProductResponse(
    Long id,
    String name,
    String manufacturer,
    String serialNumber,
    String countryOfOrigin,
    String description,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
}
