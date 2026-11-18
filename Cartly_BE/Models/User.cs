namespace Cartly_BE.Models
{
    public class User
    {
        public long userId {  get; set; }

        public string name {  get; set; }

        public string email { get; set; }

        public string password { get; set; }

        public string phone { get; set; }

        public string address { get; set; }

        public DateTime birthDate { get; set; }

        public DateTime createdBy { get; set; }

        public ICollection<Cart> Carts { get; set; } = new List<Cart>();
        public ICollection<Order> Orders { get; set; } = new List<Order>();


    }
}
