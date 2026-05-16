package com.example.inspections.seed;

import com.example.inspections.entity.InspectionBody;
import com.example.inspections.entity.InspectionControl;
import com.example.inspections.entity.Product;
import com.example.inspections.enums.Inspectorate;
import com.example.inspections.enums.Jurisdiction;
import com.example.inspections.repository.InspectionBodyRepository;
import com.example.inspections.repository.InspectionControlRepository;
import com.example.inspections.repository.ProductRepository;
import java.time.OffsetDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final InspectionBodyRepository inspectionBodyRepository;
    private final InspectionControlRepository inspectionControlRepository;

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0 || inspectionBodyRepository.count() > 0 || inspectionControlRepository.count() > 0) {
            return;
        }

        Product product1 = new Product();
        product1.setName("Milk Powder");
        product1.setManufacturer("BH Foods");
        product1.setSerialNumber("MP-2026-001");
        product1.setCountryOfOrigin("Bosnia and Herzegovina");
        product1.setDescription("Batch for local distribution");

        Product product2 = new Product();
        product2.setName("Vitamin C");
        product2.setManufacturer("Health Labs");
        product2.setSerialNumber("VC-4502");
        product2.setCountryOfOrigin("Germany");
        product2.setDescription("Supplement tablets");

        product1 = productRepository.save(product1);
        product2 = productRepository.save(product2);

        InspectionBody body1 = new InspectionBody();
        body1.setName("Federal Market Inspection Sarajevo");
        body1.setInspectorate(Inspectorate.FBIH);
        body1.setJurisdiction(Jurisdiction.MARKET_INSPECTION);
        body1.setContactPerson("Erna Berbic");

        InspectionBody body2 = new InspectionBody();
        body2.setName("RS Health Sanitary Unit Banja Luka");
        body2.setInspectorate(Inspectorate.RS);
        body2.setJurisdiction(Jurisdiction.HEALTH_SANITARY_INSPECTION);
        body2.setContactPerson("Jelena Markovic");

        body1 = inspectionBodyRepository.save(body1);
        body2 = inspectionBodyRepository.save(body2);

        InspectionControl control1 = new InspectionControl();
        control1.setInspectionDateTime(OffsetDateTime.now().minusDays(15));
        control1.setInspectionBody(body1);
        control1.setProduct(product1);
        control1.setControlResult("Packaging labels are compliant");
        control1.setProductSafe(true);

        InspectionControl control2 = new InspectionControl();
        control2.setInspectionDateTime(OffsetDateTime.now().minusDays(4));
        control2.setInspectionBody(body2);
        control2.setProduct(product2);
        control2.setControlResult("Missing one translation on instructions");
        control2.setProductSafe(false);

        inspectionControlRepository.save(control1);
        inspectionControlRepository.save(control2);
    }
}
