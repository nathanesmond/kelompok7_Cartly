// Query-string filters for public catalog search. Empty category IDs or a missing price ceiling leave those dimensions unrestricted.

namespace Cartly_BE.DTOs
{
    public class ProductSearchRequest
    {
        public string? keyword { get; set; }
        public long[] categoryIds { get; set; } = Array.Empty<long>();
        public decimal? maxPrice { get; set; }
        public bool inStock { get; set; }
        public bool madeToOrder { get; set; }
        public string sort { get; set; } = "featured";
    }
}
