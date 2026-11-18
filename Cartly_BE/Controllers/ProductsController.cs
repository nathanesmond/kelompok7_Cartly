using Microsoft.AspNetCore.Mvc;

namespace Cartly_BE.Controllers
{
    public class ProductsController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
