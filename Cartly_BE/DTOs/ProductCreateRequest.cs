using System.ComponentModel.DataAnnotations;

namespace Cartly_BE.DTOs
{
    public class ProductCreateRequest
    {
        [Range(1, long.MaxValue)]
        public long categoryId {  get; set; }

        [Required]
        [StringLength(255)]
        public string name { get; set; } = string.Empty;

        [Required]
        public string description { get; set; } = string.Empty;

        [Required]
        [Range(typeof(decimal), "0.01", "99999999.99", ParseLimitsInInvariantCulture = true)]
        public decimal price { get; set; }

        [Required]
        [Range(typeof(decimal), "0.01", "99999999.99", ParseLimitsInInvariantCulture = true)]
        public decimal weight { get; set; }

        [Required]
        [Range(0, int.MaxValue)]
        public int stock {  get; set; }

        public string? image { get; set; }

    }
}
