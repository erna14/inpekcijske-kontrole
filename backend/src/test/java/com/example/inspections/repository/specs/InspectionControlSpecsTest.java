package com.example.inspections.repository.specs;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.inspections.config.JpaConfig;
import com.example.inspections.dto.inspectioncontrol.InspectionControlListRequest;
import com.example.inspections.entity.InspectionBody;
import com.example.inspections.entity.InspectionControl;
import com.example.inspections.entity.Product;
import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import com.example.inspections.repository.InspectionBodyRepository;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.repository.ProductRepository;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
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
class InspectionControlSpecsTest {

    @Autowired private InspectionControlRepository controlRepository;
    @Autowired private InspectionBodyRepository bodyRepository;
    @Autowired private ProductRepository productRepository;

    private Product milk;
    private Product vitamin;
    private InspectionBody federal;
    private InspectionBody rsHealth;

    @BeforeEach
    void seed() {
        controlRepository.deleteAll();
        bodyRepository.deleteAll();
        productRepository.deleteAll();

        milk = productRepository.save(product("Milk Powder", "BH Foods"));
        vitamin = productRepository.save(product("Vitamin C", "Health Labs"));
        federal = bodyRepository.save(body("Federal Market Inspection", Inspectorate.FBIH, Jurisdiction.MARKET_INSPECTION, "Erna Berbic"));
        rsHealth = bodyRepository.save(body("RS Health Sanitary", Inspectorate.RS, Jurisdiction.HEALTH_SANITARY_INSPECTION, "Jelena Markovic"));

        controlRepository.save(control(federal, milk, "2026-01-10T10:00:00Z", "Compliant labels", true));
        controlRepository.save(control(rsHealth, vitamin, "2026-02-20T10:00:00Z", "Missing translation", false));
        controlRepository.save(control(federal, vitamin, "2026-03-05T10:00:00Z", "OK", true));
    }

    @Test
    void searchMatchesAcrossControlResultAndJoinedEntityNames() {
        InspectionControlListRequest request = new InspectionControlListRequest();
        request.setSearch("vitamin");

        Page<InspectionControl> page = controlRepository.findAll(InspectionControlSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getTotalElements()).isEqualTo(2);
    }

    @Test
    void filterByInspectionBodyId() {
        InspectionControlListRequest request = new InspectionControlListRequest();
        request.setInspectionBodyId(rsHealth.getId());

        Page<InspectionControl> page = controlRepository.findAll(InspectionControlSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent())
            .singleElement()
            .extracting(c -> c.getInspectionBody().getId())
            .isEqualTo(rsHealth.getId());
    }

    @Test
    void filterByProductSafe() {
        InspectionControlListRequest request = new InspectionControlListRequest();
        request.setProductSafe(false);

        Page<InspectionControl> page = controlRepository.findAll(InspectionControlSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent()).singleElement().extracting(InspectionControl::isProductSafe).isEqualTo(false);
    }

    @Test
    void filterByDateRangeInclusive() {
        InspectionControlListRequest request = new InspectionControlListRequest();
        request.setDateFrom(LocalDate.of(2026, 2, 1));
        request.setDateTo(LocalDate.of(2026, 3, 31));

        Page<InspectionControl> page = controlRepository.findAll(InspectionControlSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getTotalElements()).isEqualTo(2);
    }

    @Test
    void filtersCombineAsAnd() {
        InspectionControlListRequest request = new InspectionControlListRequest();
        request.setInspectionBodyId(federal.getId());
        request.setProductId(vitamin.getId());

        Page<InspectionControl> page = controlRepository.findAll(InspectionControlSpecs.matching(request), PageRequest.of(0, 20));

        assertThat(page.getContent())
            .singleElement()
            .extracting(InspectionControl::getControlResult)
            .isEqualTo("OK");
    }

    private static Product product(String name, String manufacturer) {
        Product p = new Product();
        p.setName(name);
        p.setManufacturer(manufacturer);
        p.setCountryOfOrigin("BA");
        return p;
    }

    private static InspectionBody body(String name, Inspectorate inspectorate, Jurisdiction jurisdiction, String contactPerson) {
        InspectionBody b = new InspectionBody();
        b.setName(name);
        b.setInspectorate(inspectorate);
        b.setJurisdiction(jurisdiction);
        b.setContactPerson(contactPerson);
        return b;
    }

    private static InspectionControl control(InspectionBody body, Product product, String iso, String result, boolean safe) {
        InspectionControl c = new InspectionControl();
        c.setInspectionBody(body);
        c.setProduct(product);
        c.setInspectionDateTime(OffsetDateTime.parse(iso).withOffsetSameInstant(ZoneOffset.UTC));
        c.setControlResult(result);
        c.setProductSafe(safe);
        return c;
    }
}
