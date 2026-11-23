// Optional history filters. Dates include the selected start/end days; the service checks the range and caller ownership.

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
