package com.example.inspections.dto.inspectioncontrol;

import com.example.inspections.dto.common.BasePageRequest;
import java.time.LocalDate;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import org.springframework.format.annotation.DateTimeFormat;

@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class InspectionControlListRequest extends BasePageRequest {

    private Long inspectionBodyId;
    private Long productId;
    private Boolean productSafe;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate dateFrom;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate dateTo;

    @Override
    public boolean hasFilters() {
        return inspectionBodyId != null
            || productId != null
            || productSafe != null
            || dateFrom != null
            || dateTo != null;
    }
}
