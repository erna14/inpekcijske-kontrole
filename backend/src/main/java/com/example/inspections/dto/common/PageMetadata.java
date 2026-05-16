package com.example.inspections.dto.common;

public record PageMetadata(
    int currentPage,
    int pageSize,
    long totalItems,
    int totalPages
) {
}
