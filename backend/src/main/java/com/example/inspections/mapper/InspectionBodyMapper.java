package com.example.inspections.mapper;

import com.example.inspections.dto.inspectionbody.InspectionBodyRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyResponse;
import com.example.inspections.entity.InspectionBody;
import org.springframework.stereotype.Component;

@Component
public class InspectionBodyMapper {

    public InspectionBody toEntity(InspectionBodyRequest request) {
        InspectionBody body = new InspectionBody();
        apply(body, request);
        return body;
    }

    public void apply(InspectionBody body, InspectionBodyRequest request) {
        body.setName(request.name());
        body.setInspectorate(request.inspectorate());
        body.setJurisdiction(request.jurisdiction());
        body.setContactPerson(request.contactPerson());
    }

    public InspectionBodyResponse toResponse(InspectionBody body) {
        return new InspectionBodyResponse(
            body.getId(),
            body.getName(),
            body.getInspectorate(),
            body.getJurisdiction(),
            body.getContactPerson(),
            body.getCreatedAt(),
            body.getUpdatedAt()
        );
    }
}
