namespace Cartly_BE.DTOs
{
    public class CategoryResponse
    {
        public long categoryId { get; set; }

        public string name { get; set; }
            = string.Empty;

        public DateTime createdAt { get; set; }
    }
}
