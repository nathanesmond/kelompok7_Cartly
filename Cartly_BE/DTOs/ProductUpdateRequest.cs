using System.ComponentModel.DataAnnotations;

namespace Cartly_BE.DTOs
{
    public class ProductUpdateRequest
    {
        [StringLength(255)]
        public string name { get; set; } = string.Empty;

        public decimal price { get; set; }

        public decimal weight { get; set; }

        [StringLength(255)]
        public string description { get; set; } = string.Empty;

        public int stock { get; set; }

        public bool status { get; set; }

        [StringLength(255)]
        public string image { get; set; } = string.Empty;
    }
}
