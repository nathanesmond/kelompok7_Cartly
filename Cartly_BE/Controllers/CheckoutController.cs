// Endpoint checkout meneruskan identitas pembeli yang login dan metode pembayaran ke CheckoutService.

using Cartly_BE.DTOs;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cartly_BE.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CheckoutController : ControllerBase
    {
        private readonly ICheckoutService _checkoutService;

        public CheckoutController(ICheckoutService checkoutService)
        {
            _checkoutService = checkoutService;
        }

        [HttpPost]
        public async Task<IActionResult> Checkout(CheckoutRequest request)
        {
            var userIdClaim = User.FindFirst("userId")?.Value;

            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var userId = long.Parse(userIdClaim);

            var results = await _checkoutService.CheckoutAsync(userId, request);

            return Ok(results);
        }
    }
}
