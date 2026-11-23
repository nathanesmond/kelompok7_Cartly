// Filter riwayat opsional; rentang mencakup seluruh hari awal/akhir, sedangkan service memeriksa rentang dan kepemilikan.

using Cartly_BE.Models;
namespace Cartly_BE.DTOs
{
    public class OrderSearchRequest
    {
        public string? keyword { get; set; }
        public long? categoryId { get; set; }
        public OrderStatus? status { get; set; }
        public DateOnly? startDate { get; set; }
        public DateOnly? endDate { get; set; }
    }
}
