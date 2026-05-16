package com.example.inspections.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.example.inspections.dto.report.InspectionControlReportRow;
import com.example.inspections.entity.InspectionControl;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.mapper.InspectionControlMapper;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.service.impl.ReportServiceImpl;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ReportServiceImplTest {

    @Mock
    private InspectionControlRepository inspectionControlRepository;
    @Mock
    private InspectionControlMapper inspectionControlMapper;

    private ReportServiceImpl reportService;

    @BeforeEach
    void setUp() {
        reportService = new ReportServiceImpl(inspectionControlRepository, inspectionControlMapper);
    }

    @Test
    void shouldFilterAndSortByBodyAndDateRange() {
        LocalDate start = LocalDate.of(2026, 1, 1);
        LocalDate end = LocalDate.of(2026, 1, 31);
        InspectionControl control = new InspectionControl();
        control.setId(1L);
        control.setInspectionDateTime(OffsetDateTime.of(2026, 1, 10, 12, 0, 0, 0, ZoneOffset.UTC));
        InspectionControlReportRow row = new InspectionControlReportRow(1L, control.getInspectionDateTime(), "P", "S", "OK", true);

        when(inspectionControlRepository.findByInspectionBody_IdAndInspectionDateTimeBetweenOrderByInspectionDateTimeAsc(eq(3L), any(), any()))
            .thenReturn(List.of(control));
        when(inspectionControlMapper.toReportRow(control)).thenReturn(row);

        List<InspectionControlReportRow> result = reportService.getInspectionControlReport(3L, start, end);

        assertEquals(1, result.size());
        assertEquals(1L, result.getFirst().id());
    }

    @Test
    void shouldRejectWhenEndDateBeforeStartDate() {
        assertThrows(
            BusinessRuleException.class,
            () -> reportService.getInspectionControlReport(1L, LocalDate.of(2026, 2, 1), LocalDate.of(2026, 1, 31))
        );
    }
}
