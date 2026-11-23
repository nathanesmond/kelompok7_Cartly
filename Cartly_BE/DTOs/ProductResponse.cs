namespace Cartly_BE.DTOs
{
    public class ProductResponse
    {
        public long productId {  get; set; }
        public long categoryId { get; set; }
        public long userId { get; set; }
        public string name { get; set; } = string.Empty;
        public string sellerName { get; set; } = string.Empty;
        public decimal price { get; set; }
        public decimal weight { get; set; }
        public string description { get; set; } = string.Empty;
        public int stock { get; set; }
        public bool status { get; set; }
        public string image { get; set; } = string.Empty;
        public DateTime createdAt { get; set; }
    }
}
