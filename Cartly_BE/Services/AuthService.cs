using Cartly_BE.DTOs;
using Cartly_BE.Models;
using Cartly_BE.Repositories;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Cartly_BE.Helpers;

namespace Cartly_BE.Services
{
    public class AuthService : IAuthService
    {
        private readonly IRepository<User> _userRepository;
        private readonly IConfiguration _config;

        public AuthService(IRepository<User> userRepository, IConfiguration config)
        {
            _userRepository = userRepository;
            _config = config;
        }

        public async Task<RegisterResponse> RegisterAsync(RegisterRequest request)
        {
            List<User> users = await _userRepository.GetAllAsync();
            if (users.Any(u => u.email == request.email))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Email sudah terdaftar."
                };
            }

            string hashedPassword = PasswordHelper.Hash(request.password);

            User newUser = new User
            {
                name = request.name,
                email = request.email,
                password = hashedPassword,
                phone = request.phone,
                address = request.address,
                birthDate = request.birthDate,
                createdAt = DateTime.UtcNow
            };

            await _userRepository.AddAsync(newUser);
            await _userRepository.SaveChangesAsync();

            return new RegisterResponse
            {
                Success = true,
                Message = "Registrasi berhasil."
            };
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.email) || string.IsNullOrWhiteSpace(request.password))
                return null;

            // Memakai fungsi GetAsync dikarenkan GetAllAsync kurang efisien karena mengambil semua user
            var user = await _userRepository.GetAsync(u => u.email == request.email);
            if (user == null)
                return null;

            bool isPasswordValid = PasswordHelper.Verify(request.password, user.password);
            if (!isPasswordValid)
                return null;

            Claim[] claims = new[]
            {
        new Claim("userId", user.userId.ToString()),
        new Claim("email", user.email)
    };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(double.Parse(_config["Jwt:ExpireMinutes"]!)),
                signingCredentials: creds);

            return new LoginResponse
            {
                Status = "success",
                Token = new JwtSecurityTokenHandler().WriteToken(token),
                User = new UserSummary
                {
                    userId = user.userId,
                    name = user.name,
                    email = user.email,
                }
            };
        }

    }
}
