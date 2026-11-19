using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{   
    public enum DeleteUserResult {
        Deleted,
        NotFound,
        EmailAlreadyExist
    }
    public interface IUserService
    {
        Task<List<UserResponse>> GetAllAsync();
        Task<UserResponse?> GetByIdAsync(long id);
        //Task<UserResponse?> Update(long id, UserUpdateRequest request);
        //Task<DeleteUserResult> Delete(long id);
    }
}
