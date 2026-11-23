// Filter query string katalog publik; kategori kosong atau batas harga yang tidak diisi tidak membatasi bagian tersebut.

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
