using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{   

    public interface IUserService
    {
        Task<List<UserResponse>> GetAllAsync();
        Task<UserResponse?> GetByIdAsync(long id);
        Task<UserUpdateRequest?> Update(long id, UserUpdateRequest request);
        Task Delete(long id);
    }
}
