import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useDebounce from '../../hooks/useDebounce'
import { getProducts } from '../../api/productsApi'
import type { Product, SortOrder } from '../../types/product'
import EmptyState from '../../components/EmptyState/EmptyState'
import Loader from '../../components/Loader/Loader'
import ProductGrid from '../../components/ProductGrid/ProductGrid'
import styles from './CatalogPage.module.css'

function CatalogPage() {
    const [data, setData] = useState<Product[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isError, setIsError] = useState(false)

    useEffect(() => {
        async function loadProducts() {
            try {
                const products = await getProducts()
                setData(products)
            } catch {
                setIsError(true)
            } finally {
                setIsLoading(false)
            }
        }

        loadProducts()
    }, [])

    const [searchParams, setSearchParams] = useSearchParams()

    const search = searchParams.get('search') ?? ''
    const debouncedSearch = useDebounce(search, 500)
    const category = searchParams.get('category') ?? 'all'
    const minPrice = searchParams.get('minPrice') ?? ''
    const maxPrice = searchParams.get('maxPrice') ?? ''

    const sortParam = searchParams.get('sort')
    const sort: SortOrder =
        sortParam === 'price-asc' || sortParam === 'price-desc' || sortParam === 'rating-desc'
            ? sortParam
            : 'default'

    function updateFilter(key: string, value: string) {
        const newParams = new URLSearchParams(searchParams)
        newParams.delete('page')

        if (!value || value === 'all' || value === 'default') {
            newParams.delete(key)
        } else {
            newParams.set(key, value)
        }

        setSearchParams(newParams, { replace: true })
    }

    const categories = useMemo(() => {
        if (!data) return []
        return Array.from(new Set(data.map((product) => product.category)))
    }, [data])

    const visibleProducts = useMemo(() => {
        if (!data) return []

        const result = data.filter(
            (product) =>
                product.title.toLowerCase().includes(debouncedSearch.toLowerCase()) &&
                (category === 'all' || product.category === category) &&
                (minPrice === '' || product.price >= Number(minPrice)) &&
                (maxPrice === '' || product.price <= Number(maxPrice)),
        )

        if (sort === 'price-asc') result.sort((a, b) => a.price - b.price)
        if (sort === 'price-desc') result.sort((a, b) => b.price - a.price)
        if (sort === 'rating-desc') result.sort((a, b) => b.rating - a.rating)

        return result
    }, [data, debouncedSearch, category, sort, minPrice, maxPrice])

    const PRODUCTS_PER_PAGE = 10

    const pageParam = Number(searchParams.get('page') ?? 1)

    const totalPages = Math.ceil(visibleProducts.length / PRODUCTS_PER_PAGE)

    const currentPage =
        Number.isInteger(pageParam) && pageParam > 0 ? Math.min(pageParam, totalPages || 1) : 1

    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE

    const paginatedProducts = visibleProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE)

    function handleReset() {
        setSearchParams({}, { replace: true })
    }

    function handlePageChange(page: number) {
        const newParams = new URLSearchParams(searchParams)

        if (page === 1) {
            newParams.delete('page')
        } else {
            newParams.set('page', String(page))
        }

        setSearchParams(newParams, { replace: true })
    }

    if (isLoading) return <Loader />
    if (isError) return <EmptyState message="Failed to load products" />
    if (!data || data.length === 0) return <EmptyState message="No products found" />

    return (
        <div className={styles.page}>
            <div className={styles.filters}>
                <input
                    type="text"
                    value={search}
                    onChange={(e) => updateFilter('search', e.target.value)}
                    placeholder="Search by title..."
                    className={styles.control}
                />

                <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                    placeholder="Min price"
                    className={styles.control}
                />

                <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    placeholder="Max price"
                    className={styles.control}
                />

                <select
                    value={category}
                    onChange={(e) => updateFilter('category', e.target.value)}
                    className={styles.control}
                >
                    <option value="all">All categories</option>
                    {categories.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>

                <select
                    value={sort}
                    onChange={(e) => updateFilter('sort', e.target.value)}
                    className={styles.control}
                >
                    <option value="default">Default order</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="rating-desc">Rating: high to low</option>
                </select>

                <button onClick={handleReset} className={styles.control}>
                    Reset filters
                </button>
            </div>

            {visibleProducts.length === 0 ? (
                <div className={styles.message}>
                    <p>Nothing matches your filters</p>
                    <button onClick={handleReset} className={styles.control}>
                        Reset filters
                    </button>
                </div>
            ) : (
                <>
                    <ProductGrid products={paginatedProducts} />

                    {totalPages > 1 && (
                        <div className={styles.pagination}>
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={styles.control}
                            >
                                Previous
                            </button>

                            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                                (page) => (
                                    <button
                                        key={page}
                                        onClick={() => handlePageChange(page)}
                                        className={styles.control}
                                        disabled={currentPage === page}
                                    >
                                        {page}
                                    </button>
                                ),
                            )}

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className={styles.control}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default CatalogPage
