package com.example.inspections.dto.inspectionbody;

import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InspectionBodyRequest(
    @NotBlank @Size(max = 150) String name,
    @NotNull Inspectorate inspectorate,
    @NotNull Jurisdiction jurisdiction,
    @NotBlank @Size(max = 150) String contactPerson
) {
}
