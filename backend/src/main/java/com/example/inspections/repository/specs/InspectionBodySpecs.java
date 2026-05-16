package com.example.inspections.repository.specs;

import com.example.inspections.dto.inspectionbody.InspectionBodyListRequest;
import com.example.inspections.entity.InspectionBody;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

public final class InspectionBodySpecs {

    private InspectionBodySpecs() {
    }

    public static Specification<InspectionBody> matching(InspectionBodyListRequest request) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (request.hasSearch()) {
                String like = "%" + request.normalizedSearch().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("name")), like),
                    cb.like(cb.lower(root.get("contactPerson")), like)
                ));
            }
            if (request.getInspectorate() != null) {
                predicates.add(cb.equal(root.get("inspectorate"), request.getInspectorate()));
            }
            if (request.getJurisdiction() != null) {
                predicates.add(cb.equal(root.get("jurisdiction"), request.getJurisdiction()));
            }
            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
