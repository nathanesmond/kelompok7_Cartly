namespace Cartly_BE.DTOs
{
    public class ProductResponse
    {
        public long productId {  get; set; }
        public long categoryId { get; set; }

        public string name { get; set; } = string.Empty;
    }
}
