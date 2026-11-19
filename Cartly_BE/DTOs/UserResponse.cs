namespace Cartly_BE.DTOs
{
    public class UserResponse
    {
        public long userId { get; set; }
        public string name { get; set; }
        public string email { get; set; }
        public string address { get; set; }
        public string phone { get; set; }
        public DateTime birthDate { get; set; }
    }
}
