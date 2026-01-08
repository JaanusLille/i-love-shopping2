package com.wolfram.repository;

import java.util.List;

public interface ProductRepositoryCustom {


        List<Object[]> getBrandFacetsCustom(
                        List<String> categorySlugs,
                        Integer minPriceCents,
                        Integer maxPriceCents);


                        

        List<Object[]> getCategoryFacetsCustom(
                        List<String> brandSlugs,
                        Integer minPriceCents,
                        Integer maxPriceCents);


        Object[] getPriceRangeCustom(
                        List<String> brandSlugs,
                        List<String> categorySlugs,
                        Integer minPriceCents,
                        Integer maxPriceCents);
}





//         Object[] getPriceRange(
//                         List<String> brandS,
//                         List<String> category,
//                         Integer minPriceCents,
//                         Integer maxPriceCents);
// }