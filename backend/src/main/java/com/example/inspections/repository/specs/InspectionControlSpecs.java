package com.example.inspections.repository.specs;

import com.example.inspections.dto.inspectioncontrol.InspectionControlListRequest;
import com.example.inspections.entity.InspectionControl;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

public final class InspectionControlSpecs {

    private InspectionControlSpecs() {
    }

    public static Specification<InspectionControl> matching(InspectionControlListRequest request) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (request.hasSearch()) {
                String like = "%" + request.normalizedSearch().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("controlResult")), like),
                    cb.like(cb.lower(root.get("product").get("name")), like),
                    cb.like(cb.lower(root.get("inspectionBody").get("name")), like)
                ));
            }
            if (request.getInspectionBodyId() != null) {
                predicates.add(cb.equal(root.get("inspectionBody").get("id"), request.getInspectionBodyId()));
            }
            if (request.getProductId() != null) {
                predicates.add(cb.equal(root.get("product").get("id"), request.getProductId()));
            }
            if (request.getProductSafe() != null) {
                predicates.add(cb.equal(root.get("productSafe"), request.getProductSafe()));
            }
            if (request.getDateFrom() != null) {
                OffsetDateTime from = request.getDateFrom().atStartOfDay().atOffset(ZoneOffset.UTC);
                predicates.add(cb.greaterThanOrEqualTo(root.get("inspectionDateTime"), from));
            }
            if (request.getDateTo() != null) {
                OffsetDateTime to = request.getDateTo().atTime(LocalTime.MAX).atOffset(ZoneOffset.UTC);
                predicates.add(cb.lessThanOrEqualTo(root.get("inspectionDateTime"), to));
            }
            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
