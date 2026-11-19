using Cartly_BE.Repositories;
using Cartly_BE.DTOs;
using Cartly_BE.Models;

namespace Cartly_BE.Services
{
    public class UserService : IUserService
    {
        private readonly IRepository<User> _userRepository;
        private readonly IRepository<Cart> _cartRepository;
        private readonly IRepository<Order> _orderRepository;

        public UserService(IRepository<User> userRepository, IRepository<Order> orderRepository, IRepository<Cart> cartRepository)
        {
            _userRepository = userRepository;
            _cartRepository = cartRepository;
            _orderRepository = orderRepository;
        } 

        public async Task<List<UserResponse>> GetAllAsync()
        {
            var users = await _userRepository.GetAllAsync();
            return users.Select(u => new UserResponse
            {
                userId = u.userId,
                name = u.name,
                email = u.email,
                address = u.address,
                phone = u.phone,
                birthDate = u.birthDate,
            }).ToList();
        }

        public async Task<UserResponse?> GetByIdAsync(long id)
        {
            var user = await _userRepository.GetByIdAsync(id);

            if (user == null)
                return null;

            return new UserResponse
            {
                userId = user.userId,
                name = user.name,
                email = user.email,
                address = user.address,
                phone = user.phone,
                birthDate = user.birthDate,
            };

        }

        //public Task<UserResponse?> Update(long id, UserUpdateRequest request)
        
        //}

        
    }
}
