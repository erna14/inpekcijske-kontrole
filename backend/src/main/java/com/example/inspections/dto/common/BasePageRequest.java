package com.example.inspections.dto.common;

import lombok.Data;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Data
public class BasePageRequest {

    private static final int DEFAULT_SIZE = 10;
    private static final int MAX_SIZE = 500;

    private String search;
    private Integer page = 0;
    private Integer size = DEFAULT_SIZE;
    private String sort;

    public Pageable toPageable() {
        int p = (page != null && page >= 0) ? page : 0;
        int s = (size != null && size > 0) ? Math.min(size, MAX_SIZE) : DEFAULT_SIZE;
        return PageRequest.of(p, s, parseSort(sort));
    }

    public boolean hasSearch() {
        return search != null && !search.isBlank();
    }

    public boolean hasFilters() {
        return false;
    }

    public String normalizedSearch() {
        return hasSearch() ? search.trim() : null;
    }

    private static Sort parseSort(String sortParam) {
        if (sortParam == null || sortParam.isBlank()) {
            return Sort.unsorted();
        }
        String[] parts = sortParam.split(",", 2);
        String property = parts[0].trim();
        if (property.isEmpty()) {
            return Sort.unsorted();
        }
        Sort.Direction direction = parts.length > 1
            ? Sort.Direction.fromOptionalString(parts[1].trim()).orElse(Sort.Direction.ASC)
            : Sort.Direction.ASC;
        return Sort.by(direction, property);
    }
}
