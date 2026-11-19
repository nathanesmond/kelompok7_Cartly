using Cartly_BE.DTOs;
using Cartly_BE.Models;
using Cartly_BE.Repositories;
using Microsoft.EntityFrameworkCore;

namespace Cartly_BE.Services
{
    public class ProductService : IProductService
    {
        private readonly IRepository<Product> _product;

        public ProductService(IRepository<Product> product)
        {
            _product = product;
        }

        public async Task<List<ProductResponse>> getAllAsync()
        {
            var products = await _product.GetAllAsync();

            return products.Select(p => new ProductResponse
            {
                productId = p.productId,
                categoryId = p.categoryId,
                name = p.name,
                price = p.price,
                weight = p.weight,
                description = p.description,
                stock = p.stock,
                status = p.status,
                image = p.image,
                createdAt = p.createdAt,
            }).ToList();
        }

        public async Task<List<ProductResponse>> GetByCategoryAsync(long categoryId)
        {
            var products = await _product.GetAllByConditionAsync(p =>  p.categoryId == categoryId);

            return products.Select(p => new ProductResponse
            {
                productId = p.productId,
                categoryId = p.categoryId,
                name = p.name,
                price = p.price,
                weight = p.weight,
                description = p.description,
                stock = p.stock,
                status = p.status,
                image = p.image,
                createdAt = p.createdAt,
            }).ToList();
        }

        public async Task<List<ProductResponse>> SearchAsync(string keyword)
        {
            var products = await _product.GetAllByConditionAsync(p =>
                EF.Functions.ILike(p.name, $"%{keyword.Trim()}%")
            );

            return products.Select(p => new ProductResponse{
                productId = p.productId,
                categoryId = p.categoryId,
                name = p.name,
                price = p.price,
                weight = p.weight,
                description = p.description,
                stock = p.stock,
                status = p.status,
                image = p.image,
                createdAt = p.createdAt,
            }).ToList(); 
        }

        public async Task<ProductResponse> GetByIdAsync(long id)
        {
            var products = await _product.GetByIdAsync(id);

            if (products == null) {
                return null;
            }

            return new ProductResponse
            {
                productId = products.productId,
                categoryId = products.categoryId,
                name = products.name,
                price = products.price,
                weight = products.weight,
                description = products.description,
                stock = products.stock,
                status = products.status,
                image = products.image,
                createdAt = products.createdAt,
            };
        }
    }
}
