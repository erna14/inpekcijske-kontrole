package com.example.inspections.dto.inspectionbody;

import com.example.inspections.dto.common.BasePageRequest;
import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class InspectionBodyListRequest extends BasePageRequest {

    private Inspectorate inspectorate;
    private Jurisdiction jurisdiction;

    @Override
    public boolean hasFilters() {
        return inspectorate != null || jurisdiction != null;
    }
}
