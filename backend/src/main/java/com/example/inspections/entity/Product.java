package com.example.inspections.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Product extends BaseEntity {

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 150)
    private String manufacturer;

    @Column(length = 100)
    private String serialNumber;

    @Column(nullable = false, length = 100)
    private String countryOfOrigin;

    @Column(columnDefinition = "text")
    private String description;
}
