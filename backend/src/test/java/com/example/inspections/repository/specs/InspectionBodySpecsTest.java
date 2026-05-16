package com.example.inspections.repository.specs;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.inspections.config.JpaConfig;
import com.example.inspections.dto.inspectionbody.InspectionBodyListRequest;
import com.example.inspections.entity.InspectionBody;
import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import com.example.inspections.repository.InspectionBodyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@DataJpaTest
@AutoConfigureTestDatabase
@Import(JpaConfig.class)
class InspectionBodySpecsTest {

    @Autowired
    private InspectionBodyRepository repository;

    @BeforeEach
    void seed() {
        repository.deleteAll();
        repository.save(body("Federal Market Inspection Sarajevo", Inspectorate.FBIH, Jurisdiction.MARKET_INSPECTION, "Erna Berbic"));
        repository.save(body("RS Health Sanitary Unit Banja Luka", Inspectorate.RS, Jurisdiction.HEALTH_SANITARY_INSPECTION, "Jovan"));
        repository.save(body("Brcko Market Office", Inspectorate.BRCKO_DISTRICT, Jurisdiction.MARKET_INSPECTION, "Mira"));
    }

    @Test
    void searchMatchesNameOrContactCaseInsensitive() {
        InspectionBodyListRequest request = new InspectionBodyListRequest();
        request.setSearch("BERBIC");

        Page<InspectionBody> page = repository.findAll(InspectionBodySpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent()).extracting(InspectionBody::getName).containsExactly("Federal Market Inspection Sarajevo");
    }

    @Test
    void filterByInspectorate() {
        InspectionBodyListRequest request = new InspectionBodyListRequest();
        request.setInspectorate(Inspectorate.RS);

        Page<InspectionBody> page = repository.findAll(InspectionBodySpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent()).extracting(InspectionBody::getName).containsExactly("RS Health Sanitary Unit Banja Luka");
    }

    @Test
    void filterByJurisdictionReturnsAllMatches() {
        InspectionBodyListRequest request = new InspectionBodyListRequest();
        request.setJurisdiction(Jurisdiction.MARKET_INSPECTION);

        Page<InspectionBody> page = repository.findAll(InspectionBodySpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getTotalElements()).isEqualTo(2);
    }

    @Test
    void filtersCombineAsAnd() {
        InspectionBodyListRequest request = new InspectionBodyListRequest();
        request.setInspectorate(Inspectorate.FBIH);
        request.setJurisdiction(Jurisdiction.MARKET_INSPECTION);

        Page<InspectionBody> page = repository.findAll(InspectionBodySpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent()).extracting(InspectionBody::getName).containsExactly("Federal Market Inspection Sarajevo");
    }

    private static InspectionBody body(String name, Inspectorate inspectorate, Jurisdiction jurisdiction, String contact) {
        InspectionBody body = new InspectionBody();
        body.setName(name);
        body.setInspectorate(inspectorate);
        body.setJurisdiction(jurisdiction);
        body.setContactPerson(contact);
        return body;
    }
}
