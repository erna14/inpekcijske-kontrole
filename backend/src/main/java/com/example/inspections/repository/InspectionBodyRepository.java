package com.example.inspections.repository;

import com.example.inspections.entity.InspectionBody;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface InspectionBodyRepository extends JpaRepository<InspectionBody, Long>, JpaSpecificationExecutor<InspectionBody> {
}
