package com.example.inspections.dto.report;

import java.time.LocalDate;

public record InspectionControlReportMetadata(
    Long inspectionBodyId,
    LocalDate startDate,
    LocalDate endDate,
    long totalItems
) {
}
