using Microsoft.EntityFrameworkCore;
using WPFW_opdracht.Data.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;

namespace WPFW_opdracht.Data;


public class PortfolioDb :IdentityDbContext<User>, IDataProtectionKeyContext
{
    public PortfolioDb(DbContextOptions<PortfolioDb> options) : base(options) { }

public DbSet<Project> Projects { get; set; }
public DbSet<BlogPost> BlogPosts { get; set; }
public DbSet<DataProtectionKey> DataProtectionKeys { get; set; } = null!;
}