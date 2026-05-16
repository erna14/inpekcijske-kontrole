package com.example.inspections.mapper;

import com.example.inspections.dto.inspectioncontrol.InspectionControlRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlResponse;
import com.example.inspections.dto.report.InspectionControlDetailReport;
import com.example.inspections.dto.report.InspectionControlReportRow;
import com.example.inspections.entity.InspectionBody;
import com.example.inspections.entity.InspectionControl;
import com.example.inspections.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class InspectionControlMapper {

    public InspectionControl toEntity(
        InspectionControlRequest request,
        InspectionBody inspectionBody,
        Product product
    ) {
        InspectionControl control = new InspectionControl();
        apply(control, request, inspectionBody, product);
        return control;
    }

    public void apply(
        InspectionControl control,
        InspectionControlRequest request,
        InspectionBody inspectionBody,
        Product product
    ) {
        control.setInspectionDateTime(request.inspectionDateTime());
        control.setInspectionBody(inspectionBody);
        control.setProduct(product);
        control.setControlResult(request.controlResult());
        control.setProductSafe(request.productSafe());
    }

    public InspectionControlResponse toResponse(InspectionControl control) {
        return new InspectionControlResponse(
            control.getId(),
            control.getInspectionDateTime(),
            control.getInspectionBody().getId(),
            control.getInspectionBody().getName(),
            control.getProduct().getId(),
            control.getProduct().getName(),
            control.getControlResult(),
            control.isProductSafe(),
            control.getCreatedAt(),
            control.getUpdatedAt()
        );
    }

    public InspectionControlReportRow toReportRow(InspectionControl control) {
        return new InspectionControlReportRow(
            control.getId(),
            control.getInspectionDateTime(),
            control.getProduct().getName(),
            control.getProduct().getSerialNumber(),
            control.getControlResult(),
            control.isProductSafe()
        );
    }

    public InspectionControlDetailReport toDetailReport(InspectionControl control) {
        return new InspectionControlDetailReport(
            control.getProduct().getSerialNumber(),
            control.getProduct().getName(),
            control.getProduct().getCountryOfOrigin(),
            control.getInspectionDateTime(),
            control.getControlResult()
        );
    }
}
