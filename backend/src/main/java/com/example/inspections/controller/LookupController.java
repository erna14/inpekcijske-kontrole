package com.example.inspections.controller;

import com.example.inspections.dto.common.ApiResponse;
import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import java.util.Arrays;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/lookups")
@RequiredArgsConstructor
public class LookupController {

    @GetMapping("/inspectorates")
    @Cacheable("lookups")
    public ResponseEntity<ApiResponse<List<LookupItem>>> inspectorates() {
        List<LookupItem> items = Arrays.stream(Inspectorate.values())
            .map(value -> new LookupItem(value.name(), value.name()))
            .toList();
        return ResponseEntity.ok(ApiResponse.success("Inspectorates fetched successfully", items));
    }

    @GetMapping("/jurisdictions")
    @Cacheable("lookups")
    public ResponseEntity<ApiResponse<List<LookupItem>>> jurisdictions() {
        List<LookupItem> items = Arrays.stream(Jurisdiction.values())
            .map(value -> new LookupItem(value.name(), value.name()))
            .toList();
        return ResponseEntity.ok(ApiResponse.success("Jurisdictions fetched successfully", items));
    }

    public record LookupItem(String value, String label) {
    }
}
