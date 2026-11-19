using Cartly_BE.Models;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Mvc;

namespace Cartly_BE.Controllers
{
    [ApiController]
    [Route("api/products")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _productService.getAllAsync();
            return Ok(products);
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> GetAllProductById(long id)
        {
            var products = await _productService.GetByIdAsync(id);

            if (products == null)
            {
                return NotFound(new
                {
                    message = "Category not found"
                });
            }
            return Ok(products);
        }

        [HttpGet("category/{categoryId:long}")]
        public async Task<IActionResult> GetByCategory(long categoryId)
        {
            var products = await _productService.GetByCategoryAsync(categoryId);

            return Ok(products);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery]string keyword)
        {
            var products = await _productService.SearchAsync(keyword);
            return Ok(products);
        }

    }
}
