package com.example.inspections.dto.common;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

class BasePageRequestTest {

    @Test
    void toPageableUsesDefaultsWhenUnset() {
        BasePageRequest request = new BasePageRequest();

        Pageable pageable = request.toPageable();

        assertThat(pageable.getPageNumber()).isZero();
        assertThat(pageable.getPageSize()).isEqualTo(10);
        assertThat(pageable.getSort()).isEqualTo(Sort.unsorted());
    }

    @Test
    void toPageableClampsSizeToMax() {
        BasePageRequest request = new BasePageRequest();
        request.setSize(10_000);

        assertThat(request.toPageable().getPageSize()).isEqualTo(500);
    }

    @Test
    void toPageableFallsBackOnNegativePage() {
        BasePageRequest request = new BasePageRequest();
        request.setPage(-3);

        assertThat(request.toPageable().getPageNumber()).isZero();
    }

    @Test
    void toPageableParsesSortWithDirection() {
        BasePageRequest request = new BasePageRequest();
        request.setSort("name,desc");

        Sort sort = request.toPageable().getSort();

        assertThat(sort.getOrderFor("name")).isNotNull();
        assertThat(sort.getOrderFor("name").getDirection()).isEqualTo(Sort.Direction.DESC);
    }

    @Test
    void toPageableDefaultsSortDirectionToAsc() {
        BasePageRequest request = new BasePageRequest();
        request.setSort("name");

        assertThat(request.toPageable().getSort().getOrderFor("name").getDirection())
            .isEqualTo(Sort.Direction.ASC);
    }

    @Test
    void hasSearchTrueOnlyForNonBlank() {
        BasePageRequest request = new BasePageRequest();
        assertThat(request.hasSearch()).isFalse();

        request.setSearch("   ");
        assertThat(request.hasSearch()).isFalse();

        request.setSearch("milk");
        assertThat(request.hasSearch()).isTrue();
    }

    @Test
    void normalizedSearchTrimsWhitespace() {
        BasePageRequest request = new BasePageRequest();
        request.setSearch("  milk  ");

        assertThat(request.normalizedSearch()).isEqualTo("milk");
    }
}
