import { ListApi, ProductModel } from "@app/js/app.types";
import { baseAxios } from "../axiosApi";
import catchError from "../catchError";



export default async function productListApi(limit = 15, orderBy = "id,desc", offset = 0, query = "") {

    const queryParams = new URLSearchParams({
        "orderBy": orderBy,
        "limit": limit.toString(),
        "offset": offset.toString()
    });

    if (query) {
        queryParams.append("query", query);
    }

    try {
        const { data } = await baseAxios.get<ListApi<ProductModel>>(`api/products?${queryParams}`);

        return data;
    } catch (error) {
        return catchError(error);
    }
}
