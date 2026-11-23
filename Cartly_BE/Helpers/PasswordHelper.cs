// Hash passwords with BCrypt and verify login input against the stored hash; plaintext passwords are not stored.

using BCrypt.Net;

namespace Cartly_BE.Helpers
{
    public class PasswordHelper
    {
        public static string Hash(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
        }

        public static bool Verify(string password, string hashedPassword)
        {
            return BCrypt.Net.BCrypt.Verify(password, hashedPassword);
        }
    }
}