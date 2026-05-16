package com.example.inspections.controller;

import com.example.inspections.dto.common.ApiResponse;
import com.example.inspections.dto.common.PageMetadata;
import com.example.inspections.dto.inspectioncontrol.InspectionControlListRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlResponse;
import com.example.inspections.service.InspectionControlService;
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
@RequestMapping("/api/inspection-controls")
@RequiredArgsConstructor
public class InspectionControlController {

    private final InspectionControlService inspectionControlService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<InspectionControlResponse>>> getAll(@ModelAttribute InspectionControlListRequest request) {
        Page<InspectionControlResponse> page = inspectionControlService.findAll(request);
        PageMetadata metadata = new PageMetadata(
            page.getNumber() + 1,
            page.getSize(),
            page.getTotalElements(),
            page.getTotalPages()
        );
        return ResponseEntity.ok(ApiResponse.success("Inspection controls fetched successfully", page.getContent(), metadata));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InspectionControlResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Inspection control fetched successfully", inspectionControlService.findById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InspectionControlResponse>> create(@Valid @RequestBody InspectionControlRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created("Inspection control created successfully", inspectionControlService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<InspectionControlResponse>> update(
        @PathVariable Long id,
        @Valid @RequestBody InspectionControlRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Inspection control updated successfully", inspectionControlService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        inspectionControlService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Inspection control deleted successfully", null));
    }
}
