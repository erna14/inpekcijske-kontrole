package com.example.inspections.entity;

import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class InspectionBody extends BaseEntity {

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private Inspectorate inspectorate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 48)
    private Jurisdiction jurisdiction;

    @Column(nullable = false, length = 150)
    private String contactPerson;
}
