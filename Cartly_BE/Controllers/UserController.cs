using Cartly_BE.DTOs;
using Cartly_BE.Repositories;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Mvc;

namespace Cartly_BE.Controllers
{
    [ApiController]
    [Route("api/users")]
    public class UserResponse : ControllerBase
    {
        private readonly IUserService _userService;

        public UserResponse(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllCategories()
        {
            var categories =
                await _userService.GetAllAsync();

            return Ok(categories);
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> GetCategoryById(long id)
        {
            var category =
                await _userService.GetByIdAsync(id);

            if (category == null)
            {
                return NotFound(new
                {
                    message = "User not found"
                });
            }

            return Ok(category);
        }
    }
}
