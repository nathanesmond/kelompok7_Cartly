using Cartly_BE.DTOs;
using Cartly_BE.Repositories;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Authorization;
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
        public async Task<IActionResult> GetAllUsers()
        {
            var categories =
                await _userService.GetAllAsync();

            return Ok(categories);
        }

        [HttpGet("{id:long}")]
        public async Task<IActionResult> GetUserById(long id)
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

        [Authorize]
        [HttpPut("{id:long}")]
        public async Task<IActionResult> UpdateUser(long id, [FromBody] UserUpdateRequest request)
        {
            var updatedUser = await _userService.Update(id, request);

            return Ok(updatedUser);
        }

        [Authorize]
        [HttpDelete("{id:long}")]
        public async Task<IActionResult> DeleteUser(long id)
        {
            await _userService.Delete(id);
            return Ok(new
            {
                message = "User Successfully Deleted"
            });
        }
    }
}
