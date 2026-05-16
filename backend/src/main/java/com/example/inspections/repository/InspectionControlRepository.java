package com.example.inspections.repository;

import com.example.inspections.entity.InspectionControl;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface InspectionControlRepository extends JpaRepository<InspectionControl, Long>, JpaSpecificationExecutor<InspectionControl> {

    boolean existsByProductId(Long productId);

    boolean existsByInspectionBodyId(Long inspectionBodyId);

    List<InspectionControl> findByInspectionBody_IdAndInspectionDateTimeBetweenOrderByInspectionDateTimeAsc(
        Long inspectionBodyId,
        OffsetDateTime startDateTime,
        OffsetDateTime endDateTime
    );
}
