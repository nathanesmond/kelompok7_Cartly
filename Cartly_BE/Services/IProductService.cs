using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface IProductService
    {
        Task<List<ProductResponse>> getAllAsync();
        Task<ProductResponse> GetByIdAsync(long id);
        Task<List<ProductResponse>> GetFeaturedAsync();
        Task<List<ProductResponse>> GetByCategoryAsync(long categoryId, ProductSearchRequest? request = null);
        Task<List<ProductResponse>> SearchAsync(ProductSearchRequest request);
        Task<decimal> GetMaxPriceAsync();
        Task<List<ProductResponse>> GetMyProductsAsync(long userId);
        Task<ProductResponse> GetMyProductByIdAsync(  long productId, long userId);
        Task<ProductResponse> CreateAsync (ProductCreateRequest request, long userId);
        Task<ProductUpdateRequest> Update(long id, ProductUpdateRequest requst, long userId);
        Task<string> UploadProductImageAsync(IFormFile file);
        Task Unlist(long id, long userId);

    }
}
