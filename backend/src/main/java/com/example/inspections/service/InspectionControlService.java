package com.example.inspections.service;

import com.example.inspections.dto.inspectioncontrol.InspectionControlListRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlResponse;
import org.springframework.data.domain.Page;

public interface InspectionControlService {
    Page<InspectionControlResponse> findAll(InspectionControlListRequest request);
    InspectionControlResponse findById(Long id);
    InspectionControlResponse create(InspectionControlRequest request);
    InspectionControlResponse update(Long id, InspectionControlRequest request);
    void delete(Long id);
}
