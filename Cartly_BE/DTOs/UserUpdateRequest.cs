using System.ComponentModel.DataAnnotations;

namespace Cartly_BE.DTOs
{
    public class UserUpdateRequest
    {
        [StringLength(255)]
        public string name { get; set; } = string.Empty;

        [EmailAddress]
        [StringLength(255)]
        public string email { get; set; } = string.Empty;

        [StringLength(255)]
        public string address { get; set; } = string.Empty;
        
        [StringLength(255)]
        public string phone { get; set; } = string.Empty;

        public DateOnly birthDate { get; set; }
    }
}
