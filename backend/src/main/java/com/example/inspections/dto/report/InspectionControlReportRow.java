package com.example.inspections.dto.report;

import java.time.OffsetDateTime;

public record InspectionControlReportRow(
    Long id,
    OffsetDateTime inspectionDateTime,
    String productName,
    String productSerialNumber,
    String controlResult,
    boolean productSafe
) {
}
