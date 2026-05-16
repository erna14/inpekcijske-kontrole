package com.example.inspections.service.impl;

import com.example.inspections.dto.inspectionbody.InspectionBodyListRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyRequest;
import com.example.inspections.dto.inspectionbody.InspectionBodyResponse;
import com.example.inspections.entity.InspectionBody;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.exception.ResourceNotFoundException;
import com.example.inspections.mapper.InspectionBodyMapper;
import com.example.inspections.repository.InspectionBodyRepository;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.repository.specs.InspectionBodySpecs;
import com.example.inspections.service.InspectionBodyService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InspectionBodyServiceImpl implements InspectionBodyService {

    private final InspectionBodyRepository inspectionBodyRepository;
    private final InspectionControlRepository inspectionControlRepository;
    private final InspectionBodyMapper inspectionBodyMapper;

    @Override
    @Transactional(readOnly = true)
    @Cacheable(
        value = "inspectionBodies",
        key = "#request",
        unless = "#request.hasSearch() || #request.hasFilters() || #request.page != 0 || #request.size > 500"
    )
    public Page<InspectionBodyResponse> findAll(InspectionBodyListRequest request) {
        return inspectionBodyRepository.findAll(InspectionBodySpecs.matching(request), request.toPageable())
            .map(inspectionBodyMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public InspectionBodyResponse findById(Long id) {
        return inspectionBodyMapper.toResponse(getInspectionBodyById(id));
    }

    @Override
    @Transactional
    @CacheEvict(value = "inspectionBodies", allEntries = true)
    public InspectionBodyResponse create(InspectionBodyRequest request) {
        InspectionBody body = inspectionBodyMapper.toEntity(request);
        return inspectionBodyMapper.toResponse(inspectionBodyRepository.save(body));
    }

    @Override
    @Transactional
    @CacheEvict(value = "inspectionBodies", allEntries = true)
    public InspectionBodyResponse update(Long id, InspectionBodyRequest request) {
        InspectionBody body = getInspectionBodyById(id);
        inspectionBodyMapper.apply(body, request);
        return inspectionBodyMapper.toResponse(inspectionBodyRepository.save(body));
    }

    @Override
    @Transactional
    @CacheEvict(value = "inspectionBodies", allEntries = true)
    public void delete(Long id) {
        InspectionBody body = getInspectionBodyById(id);
        if (inspectionControlRepository.existsByInspectionBodyId(id)) {
            throw new BusinessRuleException("Cannot delete inspection body because it is referenced by inspection controls");
        }
        inspectionBodyRepository.delete(body);
    }

    private InspectionBody getInspectionBodyById(Long id) {
        return inspectionBodyRepository.findById(id).orElseThrow(() -> ResourceNotFoundException.of("Inspection body", id));
    }
}
