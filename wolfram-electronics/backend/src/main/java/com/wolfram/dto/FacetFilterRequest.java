package com.wolfram.dto;

import java.util.List;

public record FacetFilterRequest(
        List<String> brands,
        List<String> categories,
        Integer minPriceCents,
        Integer maxPriceCents) {
}
