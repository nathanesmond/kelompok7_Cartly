using Cartly_BE.Repositories;
using Cartly_BE.DTOs;
using Cartly_BE.Models;
using Cartly_BE.Exceptions;
namespace Cartly_BE.Services
{
    // Membaca dan mengubah profil; response menyertakan progres membership tanpa mengirim password.
    public class UserService : IUserService
    {
        private readonly MembershipService _membershipService;
        private readonly IRepository<User> _userRepository;
        private readonly IRepository<Cart> _cartRepository;
        private readonly IRepository<Order> _orderRepository;

        public UserService(IRepository<User> userRepository, IRepository<Order> orderRepository, IRepository<Cart> cartRepository, MembershipService membershipService)
        {
            _membershipService = membershipService;
            _userRepository = userRepository;
            _cartRepository = cartRepository;
            _orderRepository = orderRepository; 
        } 

        public async Task<List<UserResponse>> GetAllAsync()
        {
            List<User> users = await _userRepository.GetAllAsync();
            return users.Select(toResponse).ToList();
        }

        public async Task<UserResponse?> GetByIdAsync(long id)
        {
            User? user = await _userRepository.GetByIdAsync(id);

            if (user == null)
            {
                throw new NotFoundException("User Not Found");
            }
                

            return toResponse(user);

        }

        // Menolak email yang sudah digunakan dan menyimpan perubahan profil; controller memberikan ID pengguna yang berwenang.
        public async Task<UserUpdateRequest?> Update(long id, UserUpdateRequest request)
        {
            User? user = await _userRepository.GetByIdAsync(id);
            if(user == null)
            {
                throw new NotFoundException("User Not Found");
            }

            string email = request.email.Trim();

            bool emailExist = await _userRepository.AnyAsync(
                u => u.email == email && u.userId != id
            );


            if (emailExist)
            {
                throw new ConflictException("Email already Exists");
            }

            user.name = request.name.Trim();
            user.email = request.email;
            user.address = request.address.Trim();
            user.phone = request.phone.Trim();
            user.birthDate = request.birthDate;
            
            await _userRepository.SaveChangesAsync();
            
            return toUpdateResponse(user);
        }

        public async Task Delete(long id)
        {
            User? user = await _userRepository.GetByIdAsync(id);
            if (user == null)
            {
                throw new NotFoundException("User Not Found");
            }

            bool hasCart = await _cartRepository.AnyAsync(
                c => c.cartId == id);

            bool hasOrder = await _orderRepository.AnyAsync(
                o => o.orderId == id);

            if(hasCart || hasOrder)
            {
                throw new ConflictException(" Cannot delete user because they have existing Cart or Order");
            }

            _userRepository.Delete(user);
            await _userRepository.SaveChangesAsync();
        }

        // Menggabungkan data profil dengan ringkasan MembershipService untuk kartu membership di frontend.
        public UserResponse toResponse(User user)
        {
            return new UserResponse
            {
                userId = user.userId,
                name = user.name,
                email = user.email,
                address = user.address,
                phone = user.phone,
                birthDate = user.birthDate,
                membership = _membershipService.GetSummary(user),
                membershipTier = user.MembershipTier,
                yearlySpending = user.YearlySpending
            };
        }

        public UserUpdateRequest toUpdateResponse(User user)
        {
            return new UserUpdateRequest
            {
                name = user.name,
                email = user.email,
                address = user.address,
                phone = user.phone,
                birthDate = user.birthDate,
            };
        }
        

        
    }
}
