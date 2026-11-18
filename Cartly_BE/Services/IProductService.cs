using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface IProductService
    {
        Task<List<ProductResponse>> getAllAsync();
        //Task<ProductResponse> GetByIdAsync(long id);

    }
}
