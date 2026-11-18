using Cartly_BE.DTOs;
using Cartly_BE.Models;
using Cartly_BE.Repositories;

namespace Cartly_BE.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly IRepository<Category> _categoryRepository;

        public CategoryService(IRepository<Category> categoryRepository)
        {
            _categoryRepository = categoryRepository;
        }

        public async Task<List<CategoryResponse>> GetAllAsync()
        {
            var categories = await _categoryRepository.GetAllAsync();

            return categories.Select( c => new CategoryResponse
            {
                categoryId = c.categoryId,
                name = c.name,
                createdAt = c.createdAt 
            }).ToList();
        }

        public async Task<CategoryResponse?> GetByIdAsync(long id)
        {
            var category =
                await _categoryRepository.GetByIdAsync(id);

            if (category == null)
                return null;

            return new CategoryResponse
            {
                categoryId = category.categoryId,
                name = category.name,
                createdAt = category.createdAt
            };

        }

        // hanya test git push (abaikan komentar ini)

    }
}
