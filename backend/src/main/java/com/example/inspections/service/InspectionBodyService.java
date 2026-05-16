package com.example.inspections.service;

import com.example.inspections.dto.inspectionbody.InspectionBodyListRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyResponse;
import org.springframework.data.domain.Page;

public interface InspectionBodyService {
    Page<InspectionBodyResponse> findAll(InspectionBodyListRequest request);
    InspectionBodyResponse findById(Long id);
    InspectionBodyResponse create(InspectionBodyRequest request);
    InspectionBodyResponse update(Long id, InspectionBodyRequest request);
    void delete(Long id);
}
