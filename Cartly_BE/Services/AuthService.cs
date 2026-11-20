using Cartly_BE.DTOs;
using Cartly_BE.Helpers;
using Cartly_BE.Models;
using Cartly_BE.Repositories;
using Microsoft.IdentityModel.Tokens;
using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.RegularExpressions;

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

        //public async Task<RegisterResponse> RegisterAsync(RegisterRequest request)
        //{
        //    List<User> users = await _userRepository.GetAllAsync();
        //    if (users.Any(u => u.email == request.email))
        //    {
        //        return new RegisterResponse
        //        {
        //            Success = false,
        //            Message = "Email sudah terdaftar."
        //        };
        //    }

        //    string hashedPassword = PasswordHelper.Hash(request.password);

        //    User newUser = new User
        //    {
        //        name = request.name,
        //        email = request.email,
        //        password = hashedPassword,
        //        phone = request.phone,
        //        address = request.address,
        //        birthDate = request.birthDate,
        //        createdAt = DateTime.UtcNow
        //    };

        //    await _userRepository.AddAsync(newUser);
        //    await _userRepository.SaveChangesAsync();

        //    return new RegisterResponse
        //    {
        //        Success = true,
        //        Message = "Registrasi berhasil."
        //    };
        //}


        public async Task<RegisterResponse> RegisterAsync(RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.name))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Name cannot be empty."
                };
            }

            var nameRegex = new Regex(@"^[\p{L}\s'.-]+$");
            if (!nameRegex.IsMatch(request.name))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Name contains invalid characters."
                };
            }

            var emailRegex = new Regex(@"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$");
            if (!emailRegex.IsMatch(request.email))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Invalid email format."
                };
            }

            var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$");
            if (!passwordRegex.IsMatch(request.password))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Password must be at least 8 characters and include uppercase, lowercase, numbers, and symbols."
                };
            }

            var phoneRegex = new Regex(@"^\+?[0-9]{10,15}$");
            if (!phoneRegex.IsMatch(request.phone))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Phone number must be 10–15 digits."
                };
            }

            if (string.IsNullOrWhiteSpace(request.address))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Address is required."
                };
            }

            var addressRegex = new Regex(@"^(\S+\s+){2,}\S+$");
            if (!addressRegex.IsMatch(request.address))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Address must contain at least 3 words."
                };
            }

            if (request.birthDate == default)
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Birth date is required."
                };
            }

            if (request.birthDate > DateOnly.FromDateTime(DateTime.UtcNow))
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "You must enter a valid birth date."
                };
            }

            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            int age = today.Year - request.birthDate.Year;
            if (request.birthDate > today.AddYears(-age))
            {
                age--;
            }

            if (age < 13)
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "You must be at least 13 years old to register."
                };
            }

            var existingUser = await _userRepository.GetAsync(u => u.email == request.email);
            if (existingUser != null)
            {
                return new RegisterResponse
                {
                    Success = false,
                    Message = "Email is already registered."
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
                createdAt = DateTime.UtcNow,
                MembershipTier = MembershipTier.BRONZE,
                YearlySpending = 0m
            };

            await _userRepository.AddAsync(newUser);
            await _userRepository.SaveChangesAsync();

            return new RegisterResponse
            {
                Success = true,
                Message = "Registration successful."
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
