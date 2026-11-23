using Microsoft.AspNetCore.Diagnostics;
using System.Net;
using Cartly_BE.Exceptions;

namespace Cartly_BE.Middleware
{
    // Turn service exceptions into consistent JSON errors and HTTP codes; unexpected failures are logged with a generic client message.
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
            
        }
    

         public async Task InvokeAsync(HttpContext ctx)
            {
                try
                {
                    await _next(ctx);
                }
                catch (Exception ex)
                {
                    if (ctx.Response.HasStarted)
                    {
                        throw;
                    }

                int statusCode = ex switch
                {
                    BadRequestException => (int)HttpStatusCode.BadRequest,
                    NotFoundException => (int)HttpStatusCode.NotFound,

                    ConflictException => (int)HttpStatusCode.Conflict,

                    ForbiddenException => (int)HttpStatusCode.Forbidden,

                    _ => (int)HttpStatusCode.InternalServerError

                };

                if(statusCode == 500)
                {
                    _logger.LogError(
                        ex,
                        "Unexpected error on {Path}",
                        ctx.Request.Path);
                }

                ctx.Response.Clear();
                ctx.Response.StatusCode = statusCode;
                ctx.Response.ContentType = "application/json";


                await ctx.Response.WriteAsJsonAsync(new
                {
                    status = "error",
                    statusCode = statusCode,
                    message = statusCode == 500 ? "Internal Server Error" : ex.Message
                });
            }
         }
    }
}
