package com.example.inspections.dto.product;

import com.example.inspections.dto.common.BasePageRequest;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class ProductListRequest extends BasePageRequest {
}
