package com.example.inspections.controller;

import com.example.inspections.dto.common.ApiResponse;
import com.example.inspections.dto.report.InspectionControlDetailReport;
import com.example.inspections.dto.report.InspectionControlReportMetadata;
import com.example.inspections.dto.report.InspectionControlReportRow;
import com.example.inspections.service.ReportService;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Validated
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/inspection-controls")
    public ResponseEntity<ApiResponse<List<InspectionControlReportRow>>> inspectionControlsReport(
        @RequestParam @NotNull Long inspectionBodyId,
        @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<InspectionControlReportRow> rows = reportService.getInspectionControlReport(inspectionBodyId, startDate, endDate);
        InspectionControlReportMetadata metadata = new InspectionControlReportMetadata(
            inspectionBodyId,
            startDate,
            endDate,
            rows.size()
        );
        return ResponseEntity.ok(ApiResponse.success("Inspection control report generated successfully", rows, metadata));
    }

    @GetMapping("/inspection-controls/{id}/details")
    public ResponseEntity<ApiResponse<InspectionControlDetailReport>> inspectionControlDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Inspection control detail report fetched successfully", reportService.getInspectionControlDetail(id)));
    }
}
