// Endpoint profil memanggil UserService; /me mengambil ID pengguna dari JWT, bukan dari input pengguna.

using Cartly_BE.DTOs;
using Cartly_BE.Repositories;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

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


        private long? GetAuthenticatedUserId()
        {
            string? claim = User.FindFirstValue("userId");

            return long.TryParse(claim, out long id)
                ? id
                : null;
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
        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId = GetAuthenticatedUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid user identity"
                });
            }

            var user = await _userService.GetByIdAsync(userId.Value);

            return Ok(user);
        }


        [Authorize]
        [HttpPut("me")]
        public async Task<IActionResult> UpdateMyProfile([FromBody] UserUpdateRequest request)
            {
                var userId = GetAuthenticatedUserId();

                if (userId == null)
                {
                    return Unauthorized(new
                    {
                        message = "Invalid user identity"
                    });
                }

                var updatedUser = await _userService.Update(
                    userId.Value,
                    request
                );

                return Ok(updatedUser);
            }

        [Authorize]
        [HttpPut("{id:long}")]
        public async Task<IActionResult> UpdateUser(long id, [FromBody] UserUpdateRequest request)
        {

            var authenticatedUserId = GetAuthenticatedUserId();

            if (authenticatedUserId == null)
                return Unauthorized();

            if (authenticatedUserId.Value != id)
                return Forbid();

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
