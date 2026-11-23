using Cartly_BE.Data;
using Cartly_BE.Middleware;
using Cartly_BE.Repositories;
using Cartly_BE.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.FileProviders;

using Serilog;
using System.Text;
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var builder = WebApplication.CreateBuilder(args);



// Connect EF Core to PostgreSQL using the configured Cartly connection string.
var connStr = builder.Configuration.GetConnectionString("Cartly");
builder.Services.AddDbContext<CartlyDbContext>(opt => opt.UseNpgsql(connStr));

// Dependency injection creates request-scoped repositories and services for controller constructors.
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<ICartService, CartService>();
builder.Services.AddScoped<ICheckoutService, CheckoutService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();
builder.Services.AddScoped<MembershipService>();

// Add services to the container.
builder.Services.AddControllers();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer(); 
builder.Services.AddSwaggerGen();

// Validate JWT signature, issuer, audience, and expiry before protected endpoints run.
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!)
            )
        };
    });

builder.Services.AddAuthorization();

// Allow the local Angular origin to make browser API requests.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

string webRoot = Path.Combine(
    app.Environment.ContentRootPath,
    "wwwroot"
);

Directory.CreateDirectory(webRoot);


app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/uploads"))
    {
        string relativePath = context.Request.Path.Value!
            .TrimStart('/')
            .Replace('/', Path.DirectorySeparatorChar);

        string physicalPath = Path.GetFullPath(
            Path.Combine(webRoot, relativePath)
        );

        await next();
    }
    else
    {
        await next();
    }
});

// Serve uploaded product images from wwwroot so their /uploads/products URLs can be displayed in Angular.
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(webRoot),
    RequestPath = ""
});




app.Logger.LogInformation(
    "Content Root: {Path}",
    app.Environment.ContentRootPath
);

app.Logger.LogInformation(
    "Web Root: {Path}",
    webRoot
);

string uploadsFolder = Path.Combine(
    webRoot,
    "uploads",
    "products"
);

app.Logger.LogInformation(
    "Uploads folder exists: {Exists}",
    Directory.Exists(uploadsFolder)
);

if (Directory.Exists(uploadsFolder))
{
    foreach (var file in Directory.GetFiles(uploadsFolder))
    {
        app.Logger.LogInformation(
            "Found uploaded file: {File}",
            Path.GetFileName(file)
        );
    }
}

app.UseMiddleware<GlobalExceptionMiddleware>();  

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowAngular");
// Read the token first; authorization then decides whether the matched controller action may run.
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
