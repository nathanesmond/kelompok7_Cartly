using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface IProductService
    {
        Task<List<ProductResponse>> getAllAsync();
        Task<ProductResponse> GetByIdAsync(long id);
        Task<List<ProductResponse>> GetByCategoryAsync(long categoryId);
        Task<List<ProductResponse>> SearchAsync(string keyword);
        Task<ProductResponse> CreateAsync (ProductCreateRequest request);
        Task<ProductUpdateRequest> Update(long id, ProductUpdateRequest requst);
        Task Unlist(long id);

    }
}
