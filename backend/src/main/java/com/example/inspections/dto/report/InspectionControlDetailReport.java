package com.example.inspections.dto.report;

import java.time.OffsetDateTime;

public record InspectionControlDetailReport(
    String productSerialNumber,
    String productName,
    String productCountryOfOrigin,
    OffsetDateTime inspectionDateTime,
    String controlResult
) {
}
