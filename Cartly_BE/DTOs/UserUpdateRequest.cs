using System.ComponentModel.DataAnnotations;

namespace Cartly_BE.DTOs
{
    public class UserUpdateRequest
    {
        [StringLength(255)]
        public string name { get; set; }

        [EmailAddress]
        [StringLength(255)]
        public string email { get; set; }

        [StringLength(255)]
        public string address { get; set; }

        [StringLength(255)]
        public string phoneNumber { get; set; }

        public DateOnly birthDate { get; set; }
    }
}
