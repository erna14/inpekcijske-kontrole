package com.example.inspections.service.impl;

import com.example.inspections.dto.report.InspectionControlDetailReport;
import com.example.inspections.dto.report.InspectionControlReportRow;
import com.example.inspections.entity.InspectionControl;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.exception.ResourceNotFoundException;
import com.example.inspections.mapper.InspectionControlMapper;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.service.ReportService;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final InspectionControlRepository inspectionControlRepository;
    private final InspectionControlMapper inspectionControlMapper;

    @Override
    @Transactional(readOnly = true)
    public List<InspectionControlReportRow> getInspectionControlReport(
        Long inspectionBodyId,
        LocalDate startDate,
        LocalDate endDate
    ) {
        if (endDate.isBefore(startDate)) {
            throw new BusinessRuleException("End date cannot be before start date");
        }
        OffsetDateTime start = startDate.atStartOfDay().atOffset(ZoneOffset.UTC);
        OffsetDateTime end = endDate.atTime(LocalTime.MAX).atOffset(ZoneOffset.UTC);
        return inspectionControlRepository
            .findByInspectionBody_IdAndInspectionDateTimeBetweenOrderByInspectionDateTimeAsc(inspectionBodyId, start, end)
            .stream()
            .map(inspectionControlMapper::toReportRow)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public InspectionControlDetailReport getInspectionControlDetail(Long inspectionControlId) {
        InspectionControl control = inspectionControlRepository
            .findById(inspectionControlId)
            .orElseThrow(() -> ResourceNotFoundException.of("Inspection control", inspectionControlId));
        return inspectionControlMapper.toDetailReport(control);
    }
}
