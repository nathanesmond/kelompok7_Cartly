// Authenticated cart endpoints obtain userId from the JWT and delegate quantity, stock, and total rules to CartService.

using Cartly_BE.DTOs;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cartly_BE.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        private long GetUserId()
        {
            return long.Parse(User.FindFirst("userId")!.Value);
        }

        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            var userId = GetUserId();

            var result = await _cartService.GetCartAsync(userId);

            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> AddItem(AddCartItemRequest request)
        {
            var userId = GetUserId();

            var result = await _cartService.AddItemAsync(userId, request);

            return Ok(result);
        }

        [HttpPut("{cartItemId:long}")]
        public async Task<IActionResult> UpdateQuantity(long cartItemId, UpdateCartItemRequest request)
        {
            var userId = GetUserId();

            var result = await _cartService.UpdateQuantityAsync(userId, cartItemId, request);
            return Ok(result);
        }

        [HttpDelete("{cartItemId:long}")]
        public async Task<IActionResult> RemoveItem(long cartItemId)
        {
            var userId = GetUserId();
            await _cartService.RemoveItemAsync(userId, cartItemId);
            return Ok(new {message = "Cart item removed successfully"});
        }
    }
}
