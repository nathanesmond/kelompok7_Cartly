// Catalog grouping referenced by products and used by search filters.

namespace Cartly_BE.Models
{
    public class Category
    {
        public long categoryId {  get; set; }
        public string name { get; set; } = string.Empty;
        public DateTime createdAt { get; set; }

        public ICollection<Product> Products { get; set; } = new List<Product>();

    }
}
