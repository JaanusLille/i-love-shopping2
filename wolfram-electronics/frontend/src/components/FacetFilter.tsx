import React from "react";
import "./FacetFilter.css";
// import "./styles/FacetFilter.css";

export interface FacetValue {
    value: string;
    slug: string;
    count: number;
}

export interface Facets {
    brands: FacetValue[];
    categories: FacetValue[];
    minPriceCents: number | null;
    maxPriceCents: number | null;
}

export interface FacetFilters {
    brands: string[];
    categories: string[];
    minPriceCents: number | null;
    maxPriceCents: number | null;
}
interface FacetFilterProps {
    facets: Facets;
    filters: FacetFilters;
    // onFiltersChange: (filters: Facets) => void;
    onFiltersChange: (filters: FacetFilters) => void;
}




// formatPrice shows proper price display. Customers need to see prices in euros. Entity uses cents because we dont want any stupid problems with decimal places
const formatPrice = (cents: number | null, currency: string = "EUR"): string => {
    if (cents === null) return "";
    return `${(cents / 100).toFixed(2)} ${currency}`;
};



// FacetFilter will render a sidebar filter panel for helping product search results.  Will display price range, brand checkboxes, category checkboxes, etc
const FacetFilter: React.FC<FacetFilterProps> = ({
    facets,
    filters,
    onFiltersChange,
}) => {

    // handleBrandToggle will activate a brand filter, or turn off. If the brand is selected, it removes it from the filters

    const handleBrandToggle = (slug: string) => {
        const newBrands = filters.brands.includes(slug)
            ? filters.brands.filter((b) => b !== slug)
            : [...filters.brands, slug];
        onFiltersChange({ ...filters, brands: newBrands });
    };



    // handleCategoryToggle will administrate a category filter in the faceted search functionality. This will allow allow users to select/deselect multiple categories for filtering products

    const handleCategoryToggle = (slug: string) => {
        const newCategories = filters.categories.includes(slug)
            ? filters.categories.filter((c) => c !== slug)
            : [...filters.categories, slug];
        onFiltersChange({ ...filters, categories: newCategories });
    };



    // handleMinPriceChange will handle the minimum price input field. Converts the euro value to cents and updates filter state. is needed to allow users to set a minimum price

    const handleMinPriceChange = (value: string) => {
        const cents = value === "" ? null : Math.round(parseFloat(value) * 100);
        onFiltersChange({ ...filters, minPriceCents: cents });
    };


    // handleMaxPriceChange will handle the maximum price input field


    const handleMaxPriceChange = (value: string) => {
        const cents = value === "" ? null : Math.round(parseFloat(value) * 100);
        onFiltersChange({ ...filters, maxPriceCents: cents });
    };


    // clearFilters will reset all active filters to default empty state


    const clearFilters = () => {
        onFiltersChange({
            brands: [],
            categories: [],
            minPriceCents: null,
            maxPriceCents: null,
        });
    };

    //  Siia on vaja veel ühte meetodit et piirata hinnavahemikku

    const hasActiveFilters =
        filters.brands.length > 0 ||
        filters.categories.length > 0 ||
        filters.minPriceCents !== null ||
        filters.maxPriceCents !== null;
    // 
    const minPriceEur = facets.minPriceCents ? facets.minPriceCents / 100 : 0;
    const maxPriceEur = facets.maxPriceCents ? facets.maxPriceCents / 100 : 10000;
    const currentMinEur = filters.minPriceCents ? filters.minPriceCents / 100 : minPriceEur;
    const currentMaxEur = filters.maxPriceCents ? filters.maxPriceCents / 100 : maxPriceEur;




    return (
        <aside className="facet-filter">
            <div className="facet-filter-header">
                <h2>Refine Results</h2>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="clear-filters-button"
                    >
                        Clear All
                    </button>
                )}
            </div>

            {/* Hinnavahemik */}
            <div className="facet-section">
                <h3 className="facet-section-title">Price Range</h3>
                <div className="price-range-inputs">
                    <div className="price-input-group">
                        <label htmlFor="min-price">Min Price (EUR)</label>
                        <input
                            id="min-price"
                            type="number"
                            min={minPriceEur}
                            max={maxPriceEur}
                            step="0.01"
                            value={currentMinEur === minPriceEur ? "" : currentMinEur}
                            onChange={(e) => handleMinPriceChange(e.target.value)}
                            placeholder={minPriceEur.toString()}
                        />
                    </div>
                    <div className="price-input-group">
                        <label htmlFor="max-price">Max Price (EUR)</label>
                        <input
                            id="max-price"
                            type="number"
                            min={minPriceEur}
                            max={maxPriceEur}
                            step="0.01"
                            value={currentMaxEur === maxPriceEur ? "" : currentMaxEur}
                            onChange={(e) => handleMaxPriceChange(e.target.value)}
                            placeholder={maxPriceEur.toString()}
                        />
                    </div>
                </div>
                {facets.minPriceCents !== null && facets.maxPriceCents !== null && (
                    <div className="price-range-info">
                        Range: {formatPrice(facets.minPriceCents)} - {formatPrice(facets.maxPriceCents)}
                    </div>
                )}




            </div>

            {/* Brändid */}
            {facets.brands.length > 0 && (
                <div className="facet-section">
                    <h3 className="facet-section-title">Brands</h3>
                    <div className="facet-checkbox-list">
                        {facets.brands.map((brand) => (
                            <label key={brand.slug} className="facet-checkbox-item">
                                <input
                                    type="checkbox"
                                    checked={filters.brands.includes(brand.slug)}
                                    onChange={() => handleBrandToggle(brand.slug)}
                                />
                                <span className="facet-label-text">
                                    {brand.value} <span className="facet-count">({brand.count})</span>
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            )}

            {/* Kategooriad */}
            {facets.categories.length > 0 && (
                <div className="facet-section">
                    <h3 className="facet-section-title">Categories</h3>
                    <div className="facet-checkbox-list">
                        {facets.categories.map((category) => (
                            <label key={category.slug} className="facet-checkbox-item">
                                <input
                                    type="checkbox"
                                    checked={filters.categories.includes(category.slug)}
                                    onChange={() => handleCategoryToggle(category.slug)}
                                />
                                <span className="facet-label-text">
                                    {category.value} <span className="facet-count">({category.count})</span>
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </aside>
    );
};

export default FacetFilter;


// DTO-d on lisatud
// service uuendatud
// kontroller kontrollitud
// 
// 
// 