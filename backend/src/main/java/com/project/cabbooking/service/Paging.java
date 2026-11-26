package com.project.cabbooking.service;

import com.project.cabbooking.dto.ApiDtos.PageResponse;
import org.springframework.data.domain.*;
import java.util.function.Function;

public final class Paging {
    private Paging() {}
    public static Pageable pageable(int page, int size, String sortField) {
        int safePage = Math.max(0, page);
        int safeSize = size <= 0 ? 10 : Math.min(size, 50);
        return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, sortField));
    }
    public static <S, T> PageResponse<T> from(Page<S> page, Function<S, T> mapper) {
        return new PageResponse<>(page.getContent().stream().map(mapper).toList(), page.getNumber(),
                page.getSize(), page.getTotalElements(), page.getTotalPages());
    }
}
