using Cartly_BE.DTOs;
using Cartly_BE.Models;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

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


        private long? GetAuthenticatedUserId()
        {
            string? claim = User.FindFirstValue("userId");

            return long.TryParse(claim, out long id)
                ? id
                : null;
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

        [HttpGet("featured")]
        public async Task<IActionResult> GetFeaturedProducts()
        {
            var products = await _productService.GetFeaturedAsync();
            return Ok(products);
        }

        [HttpGet("category/{categoryId:long}")]
        public async Task<IActionResult> GetByCategory(long categoryId)
        {
            var products = await _productService.GetByCategoryAsync(categoryId);

            return Ok(products);
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var products = await _productService.SearchAsync(keyword);
            return Ok(products);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> CreateProduct(
     [FromBody] ProductCreateRequest request)
        {
            var userId = GetAuthenticatedUserId();

            if (userId == null)
                return Unauthorized();

            var product = await _productService.CreateAsync(
                request,
                userId.Value
            );

            return CreatedAtAction(
                nameof(GetAllProductById),
                new { id = product.productId },
                product
            );
        }

        // UPDATE
        [Authorize]
        [HttpPut("{id:long}")]
        public async Task<IActionResult> UpdateProduct(
            long id,
            [FromBody] ProductUpdateRequest request)
        {
            var userId = GetAuthenticatedUserId();

            if (userId == null)
                return Unauthorized();

            var product = await _productService.Update(
                id,
                request,
                userId.Value
            );

            return Ok(product);
        }

        [Authorize]
        [HttpDelete("{id:long}")]
        public async Task<IActionResult> UnlistProduct(long id)
        {
            var userId = GetAuthenticatedUserId();

            if (userId == null)
                return Unauthorized();

            await _productService.Unlist(
                id,
                userId.Value
            );

            return NoContent();
        }
    }
}