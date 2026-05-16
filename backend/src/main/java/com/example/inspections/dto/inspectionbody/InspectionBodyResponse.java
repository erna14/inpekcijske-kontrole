package com.example.inspections.dto.inspectionbody;

import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import java.time.OffsetDateTime;

public record InspectionBodyResponse(
    Long id,
    String name,
    Inspectorate inspectorate,
    Jurisdiction jurisdiction,
    String contactPerson,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {
}
