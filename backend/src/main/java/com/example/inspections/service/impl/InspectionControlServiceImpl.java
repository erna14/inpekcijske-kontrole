package com.example.inspections.service.impl;

import com.example.inspections.dto.inspectioncontrol.InspectionControlListRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlRequest;
import com.example.inspections.dto.inspectioncontrol.InspectionControlResponse;
import com.example.inspections.entity.InspectionBody;
import com.example.inspections.entity.InspectionControl;
import com.example.inspections.entity.Product;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.exception.ResourceNotFoundException;
import com.example.inspections.mapper.InspectionControlMapper;
import com.example.inspections.repository.InspectionBodyRepository;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.repository.ProductRepository;
import com.example.inspections.repository.specs.InspectionControlSpecs;
import com.example.inspections.service.InspectionControlService;
import java.time.OffsetDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InspectionControlServiceImpl implements InspectionControlService {

    private final InspectionControlRepository inspectionControlRepository;
    private final InspectionBodyRepository inspectionBodyRepository;
    private final ProductRepository productRepository;
    private final InspectionControlMapper inspectionControlMapper;

    @Override
    @Transactional(readOnly = true)
    @Cacheable(
        value = "inspectionControls",
        key = "#request",
        unless = "#request.hasSearch() || #request.hasFilters() || #request.page != 0 || #request.size > 500"
    )
    public Page<InspectionControlResponse> findAll(InspectionControlListRequest request) {
        return inspectionControlRepository.findAll(InspectionControlSpecs.matching(request), request.toPageable())
            .map(inspectionControlMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public InspectionControlResponse findById(Long id) {
        return inspectionControlMapper.toResponse(getInspectionControlById(id));
    }

    @Override
    @Transactional
    @CacheEvict(value = "inspectionControls", allEntries = true)
    public InspectionControlResponse create(InspectionControlRequest request) {
        validateNotFutureDate(request.inspectionDateTime());
        InspectionBody body = getInspectionBodyById(request.inspectionBodyId());
        Product product = getProductById(request.productId());
        InspectionControl control = inspectionControlMapper.toEntity(request, body, product);
        return inspectionControlMapper.toResponse(inspectionControlRepository.save(control));
    }

    @Override
    @Transactional
    @CacheEvict(value = "inspectionControls", allEntries = true)
    public InspectionControlResponse update(Long id, InspectionControlRequest request) {
        validateNotFutureDate(request.inspectionDateTime());
        InspectionControl existing = getInspectionControlById(id);
        InspectionBody body = getInspectionBodyById(request.inspectionBodyId());
        Product product = getProductById(request.productId());
        inspectionControlMapper.apply(existing, request, body, product);
        return inspectionControlMapper.toResponse(inspectionControlRepository.save(existing));
    }

    @Override
    @Transactional
    @CacheEvict(value = "inspectionControls", allEntries = true)
    public void delete(Long id) {
        InspectionControl control = getInspectionControlById(id);
        inspectionControlRepository.delete(control);
    }

    private void validateNotFutureDate(OffsetDateTime inspectionDateTime) {
        if (inspectionDateTime.isAfter(OffsetDateTime.now())) {
            throw new BusinessRuleException("Inspection control date cannot be in the future");
        }
    }

    private InspectionControl getInspectionControlById(Long id) {
        return inspectionControlRepository.findById(id).orElseThrow(() -> ResourceNotFoundException.of("Inspection control", id));
    }

    private InspectionBody getInspectionBodyById(Long id) {
        return inspectionBodyRepository.findById(id).orElseThrow(() -> ResourceNotFoundException.of("Inspection body", id));
    }

    private Product getProductById(Long id) {
        return productRepository.findById(id).orElseThrow(() -> ResourceNotFoundException.of("Product", id));
    }
}
