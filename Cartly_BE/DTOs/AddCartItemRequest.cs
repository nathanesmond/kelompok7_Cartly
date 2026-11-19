namespace Cartly_BE.DTOs
{
    public class AddCartItemRequest
    {
        public long productId {  get; set; }
        public int quantity { get; set; }
    }
}
