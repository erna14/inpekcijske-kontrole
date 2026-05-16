package com.example.inspections.dto.inspectioncontrol;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;

public record InspectionControlRequest(
    @NotNull OffsetDateTime inspectionDateTime,
    @NotNull Long inspectionBodyId,
    @NotNull Long productId,
    @NotBlank @Size(max = 5000) String controlResult,
    @NotNull Boolean productSafe
) {
}
