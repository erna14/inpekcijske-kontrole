package com.example.inspections.dto.inspectioncontrol;

import java.time.OffsetDateTime;

public record InspectionControlResponse(
    Long id,
    OffsetDateTime inspectionDateTime,
    Long inspectionBodyId,
    String inspectionBodyName,
    Long productId,
    String productName,
    String controlResult,
    boolean productSafe,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
}
