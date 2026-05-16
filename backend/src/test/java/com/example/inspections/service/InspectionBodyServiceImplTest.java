package com.example.inspections.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.inspections.entity.InspectionBody;
import com.example.inspections.exception.BusinessRuleException;
import com.example.inspections.exception.ResourceNotFoundException;
import com.example.inspections.mapper.InspectionBodyMapper;
import com.example.inspections.repository.InspectionBodyRepository;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.service.impl.InspectionBodyServiceImpl;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class InspectionBodyServiceImplTest {

    @Mock
    private InspectionBodyRepository inspectionBodyRepository;
    @Mock
    private InspectionControlRepository inspectionControlRepository;
    @Mock
    private InspectionBodyMapper inspectionBodyMapper;

    private InspectionBodyServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new InspectionBodyServiceImpl(inspectionBodyRepository, inspectionControlRepository, inspectionBodyMapper);
    }

    @Test
    void findByIdThrowsWhenMissing() {
        when(inspectionBodyRepository.findById(7L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(7L))
            .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deleteRejectedWhenReferenced() {
        InspectionBody body = new InspectionBody();
        body.setId(3L);
        when(inspectionBodyRepository.findById(3L)).thenReturn(Optional.of(body));
        when(inspectionControlRepository.existsByInspectionBodyId(3L)).thenReturn(true);

        assertThatThrownBy(() -> service.delete(3L))
            .isInstanceOf(BusinessRuleException.class)
            .hasMessageContaining("referenced");

        verify(inspectionBodyRepository, never()).delete(any(InspectionBody.class));
    }

    @Test
    void deleteSucceedsWhenNotReferenced() {
        InspectionBody body = new InspectionBody();
        body.setId(3L);
        when(inspectionBodyRepository.findById(3L)).thenReturn(Optional.of(body));
        when(inspectionControlRepository.existsByInspectionBodyId(3L)).thenReturn(false);

        service.delete(3L);

        verify(inspectionBodyRepository).delete(body);
    }
}
