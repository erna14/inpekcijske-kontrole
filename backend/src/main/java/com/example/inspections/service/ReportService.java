package com.example.inspections.service;

import com.example.inspections.dto.report.InspectionControlDetailReport;
import com.example.inspections.dto.report.InspectionControlReportRow;
import java.time.LocalDate;
import java.util.List;

public interface ReportService {
    List<InspectionControlReportRow> getInspectionControlReport(Long inspectionBodyId, LocalDate startDate, LocalDate endDate);
    InspectionControlDetailReport getInspectionControlDetail(Long inspectionControlId);
}
