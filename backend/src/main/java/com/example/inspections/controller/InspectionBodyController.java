package com.example.inspections.controller;

import com.example.inspections.dto.common.ApiResponse;
import com.example.inspections.dto.common.PageMetadata;
import com.example.inspections.dto.inspectionbody.InspectionBodyListRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyResponse;
import com.example.inspections.service.InspectionBodyService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inspection-bodies")
@RequiredArgsConstructor
public class InspectionBodyController {

    private final InspectionBodyService inspectionBodyService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<InspectionBodyResponse>>> getAll(@ModelAttribute InspectionBodyListRequest request) {
        Page<InspectionBodyResponse> page = inspectionBodyService.findAll(request);
        PageMetadata metadata = new PageMetadata(
            page.getNumber() + 1,
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages()
        );
        return ResponseEntity.ok(ApiResponse.success("Inspection bodies fetched successfully", page.getContent(), metadata));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InspectionBodyResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Inspection body fetched successfully", inspectionBodyService.findById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InspectionBodyResponse>> create(@Valid @RequestBody InspectionBodyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created("Inspection body created successfully", inspectionBodyService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<InspectionBodyResponse>> update(@PathVariable Long id, @Valid @RequestBody InspectionBodyRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Inspection body updated successfully", inspectionBodyService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        inspectionBodyService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Inspection body deleted successfully", null));
    }
}
