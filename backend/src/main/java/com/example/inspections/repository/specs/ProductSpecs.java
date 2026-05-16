package com.example.inspections.repository.specs;

import com.example.inspections.dto.product.ProductListRequest;
import com.example.inspections.entity.Product;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

public final class ProductSpecs {

    private ProductSpecs() {
    }

    public static Specification<Product> matching(ProductListRequest request) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (request.hasSearch()) {
                String like = "%" + request.normalizedSearch().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("name")), like),
                    cb.like(cb.lower(root.get("manufacturer")), like),
                    cb.like(cb.lower(cb.coalesce(root.get("serialNumber"), "")), like),
                    cb.like(cb.lower(root.get("countryOfOrigin")), like)
                ));
            }
            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
