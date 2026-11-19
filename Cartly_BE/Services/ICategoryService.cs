using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface ICategoryService
    {
        Task<List<CategoryResponse>> GetAllAsync();
        Task<CategoryResponse?> GetByIdAsync(long id);
    }
}
