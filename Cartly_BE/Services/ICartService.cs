using Cartly_BE.DTOs;

namespace Cartly_BE.Services
{
    public interface ICartService
    {
        Task<CartResponse> GetCartAsync(long userId);
        Task<CartResponse> AddItemAsync(long userId, AddCartItemRequest request);
        Task<CartResponse> UpdateQuantityAsync(long userId, long cartItemId, UpdateCartItemRequest request);
        Task<bool> RemoveItemAsync(long userId, long cartItemId);
    }
}
