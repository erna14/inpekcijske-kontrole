package com.example.inspections.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import com.example.inspections.service.impl.InspectionControlServiceImpl;
import java.time.OffsetDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class InspectionControlServiceImplTest {

    @Mock
    private InspectionControlRepository inspectionControlRepository;
    @Mock
    private InspectionBodyRepository inspectionBodyRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private InspectionControlMapper inspectionControlMapper;

    private InspectionControlServiceImpl inspectionControlService;

    @BeforeEach
    void setUp() {
        inspectionControlService = new InspectionControlServiceImpl(
            inspectionControlRepository,
            inspectionBodyRepository,
            productRepository,
            inspectionControlMapper
        );
    }

    @Test
    void createShouldRejectFutureDate() {
        InspectionControlRequest request = new InspectionControlRequest(
            OffsetDateTime.now().plusDays(1),
            1L,
            1L,
            "Result",
            true
        );

        assertThrows(BusinessRuleException.class, () -> inspectionControlService.create(request));
    }

    @Test
    void updateShouldRejectFutureDate() {
        InspectionControlRequest request = new InspectionControlRequest(
            OffsetDateTime.now().plusHours(1),
            1L,
            1L,
            "Result",
            true
        );

        assertThrows(BusinessRuleException.class, () -> inspectionControlService.update(1L, request));
    }

    @Test
    void createShouldPersistWhenDateIsNowOrPast() {
        InspectionControlRequest request = new InspectionControlRequest(
            OffsetDateTime.now().minusMinutes(10),
            1L,
            1L,
            "Compliant",
            true
        );
        InspectionBody body = new InspectionBody();
        body.setId(1L);
        Product product = new Product();
        product.setId(1L);
        InspectionControl entity = new InspectionControl();
        entity.setId(10L);
        InspectionControlResponse response = new InspectionControlResponse(
            10L,
            request.inspectionDateTime(),
            1L,
            "Body",
            1L,
            "Product",
            "Compliant",
            true,
            null,
            null
        );

        when(inspectionBodyRepository.findById(1L)).thenReturn(Optional.of(body));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(inspectionControlMapper.toEntity(any(), any(), any())).thenReturn(entity);
        when(inspectionControlRepository.save(entity)).thenReturn(entity);
        when(inspectionControlMapper.toResponse(entity)).thenReturn(response);

        InspectionControlResponse created = inspectionControlService.create(request);
        assertEquals(10L, created.id());
    }

    @Test
    void findByIdThrowsWhenMissing() {
        when(inspectionControlRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> inspectionControlService.findById(404L))
            .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deleteRemovesEntity() {
        InspectionControl control = new InspectionControl();
        control.setId(5L);
        when(inspectionControlRepository.findById(5L)).thenReturn(Optional.of(control));

        inspectionControlService.delete(5L);

        verify(inspectionControlRepository).delete(control);
    }
}
