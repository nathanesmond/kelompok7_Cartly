namespace Cartly_BE.DTOs
{
    public class ProductQueryRequest
    {
        public string? search { get; set; }
        public List<long> categoryIds { get; set; } = new();
        public decimal? maxPrice { get; set; }
        public bool inStock { get; set; }
        public bool madeToOrder { get; set; }
        public string? sort { get; set; }
    }
}