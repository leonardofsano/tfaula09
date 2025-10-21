
import ProductList from "@app/js/React/components/ProductList/ProductList";
import ProductCreateForm from "@app/js/React/components/ProductCreateForm/ProductCreateForm";
import Pagination from "@app/js/React/components/Pagination/Pagination";
import { useEffect, useState, useRef } from "react";
import { ProductModel } from "@app/js/app.types";
import productListApi from "@app/js/services/api/productListApi";

export default function Products() {

    const [productList, setProductList] = useState<ProductModel[] | "error">();
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    
    const itemsPerPage = 10;
    const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        listApi();
    }, [currentPage]);

    useEffect(() => {
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        debounceTimeout.current = setTimeout(() => {
            setCurrentPage(1);
            listApi();
        }, 500);

        return () => {
            if (debounceTimeout.current) {
                clearTimeout(debounceTimeout.current);
            }
        };
    }, [searchQuery]);

    const listApi = async () => {
        setIsLoading(true);
        const offset = (currentPage - 1) * itemsPerPage;
        const resp = await productListApi(itemsPerPage, "id,desc", offset, searchQuery);
        
        if ("error" in resp) {
            setProductList("error");
            setIsLoading(false);
            return;
        }

        setProductList(resp.rows);
        const pages = Math.ceil(resp.count / itemsPerPage);
        setTotalPages(pages);
        setIsLoading(false);
    };

    const createProductHandler = () => {
        setCurrentPage(1);
        listApi();
    }

    const deleteProductHandler = () => {
        listApi();
    }

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(event.target.value);
    }

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    }

    return (
        <div className="row g-4">
            <div className="col-12">
                <div className="card border-0 shadow-sm">
                    <div className="card-body">
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0">
                                <i className="fa-solid fa-magnifying-glass text-muted"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control border-start-0"
                                placeholder="Buscar produtos por nome..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                aria-label="Campo de busca"
                            />
                            {isLoading && (
                                <span className="input-group-text bg-white border-start-0">
                                    <span className="spinner-border spinner-border-sm text-primary" role="status">
                                        <span className="visually-hidden">Carregando...</span>
                                    </span>
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <ProductCreateForm onCreate={createProductHandler} />
            <ProductList products={productList} onDelete={deleteProductHandler} />

            {totalPages > 1 && (
                <div className="col-12">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <Pagination 
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
