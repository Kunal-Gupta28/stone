using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

string dataFolder = Path.GetFullPath(builder.Configuration["DataFolder"] ?? "data", builder.Environment.ContentRootPath);
Directory.CreateDirectory(dataFolder);
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite($"Data Source={Path.Combine(dataFolder, "app.db")}"));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    AdoptEnsureCreatedDatabase(db);
    db.Database.Migrate();

    if (!db.Jobs.Any())
    {
        db.Jobs.AddRange(
            new Job
            {
                CustomerName = "Sample: Kitchen L-Shape",
                Material = "Quartz",
                ShapeType = "l-shape",
                EdgeProfile = "half-bullnose",
                TotalSqFt = 32.5m,
                TotalPrice = 3982.50m,
                CreatedDate = DateTime.UtcNow
            },
            new Job
            {
                CustomerName = "Sample: Bathroom Vanity",
                Material = "Granite",
                ShapeType = "rectangle",
                EdgeProfile = "eased",
                TotalSqFt = 11.25m,
                TotalPrice = 1404.38m,
                CreatedDate = DateTime.UtcNow
            });
        db.SaveChanges();
    }
}

app.UseSwagger();
app.UseSwaggerUI();
app.MapControllers();
app.Run();

static void AdoptEnsureCreatedDatabase(AppDbContext db)
{
    // Earlier builds used EnsureCreated(), which creates the schema without migration history.
    // Upgrade those databases in place before letting EF apply future migrations.
    db.Database.OpenConnection();
    try
    {
        DbConnection connection = db.Database.GetDbConnection();
        using DbCommand command = connection.CreateCommand();
        command.CommandText = "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'Jobs'";
        if (command.ExecuteScalar() is null)
            return;

        command.CommandText = "SELECT name FROM sqlite_master WHERE type = 'table' AND name = '__EFMigrationsHistory'";
        if (command.ExecuteScalar() is not null)
            return;

        command.CommandText = "PRAGMA table_info('Jobs')";
        using DbDataReader reader = command.ExecuteReader();
        var columns = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        while (reader.Read()) columns.Add(reader.GetString(1));
        reader.Close();

        AddColumnIfMissing(command, columns, "ShapeType", "TEXT NOT NULL DEFAULT 'rectangle'");
        AddColumnIfMissing(command, columns, "EdgeProfile", "TEXT NOT NULL DEFAULT 'eased'");
        AddColumnIfMissing(command, columns, "LayoutJson", "TEXT NOT NULL DEFAULT ''");
        AddColumnIfMissing(command, columns, "TotalSqFt", "TEXT NOT NULL DEFAULT '0'");
        AddColumnIfMissing(command, columns, "TotalPrice", "TEXT NOT NULL DEFAULT '0'");

        if (columns.Contains("CounterShape"))
        {
            command.CommandText = "UPDATE Jobs SET ShapeType = CASE lower(CounterShape) WHEN 'l-shape' THEN 'l-shape' WHEN 'u-shape' THEN 'u-shape' ELSE ShapeType END";
            command.ExecuteNonQuery();
        }

        command.CommandText = "CREATE TABLE __EFMigrationsHistory (MigrationId TEXT NOT NULL CONSTRAINT PK___EFMigrationsHistory PRIMARY KEY, ProductVersion TEXT NOT NULL)";
        command.ExecuteNonQuery();
        var efVersion = typeof(DbContext).Assembly.GetName().Version?.ToString(3) ?? "9.0.0";
        foreach (string migration in db.Database.GetMigrations())
        {
            command.CommandText = "INSERT INTO __EFMigrationsHistory (MigrationId, ProductVersion) VALUES ($migration, $version)";
            var migrationParameter = command.CreateParameter();
            migrationParameter.ParameterName = "$migration";
            migrationParameter.Value = migration;
            command.Parameters.Add(migrationParameter);
            var versionParameter = command.CreateParameter();
            versionParameter.ParameterName = "$version";
            versionParameter.Value = efVersion;
            command.Parameters.Add(versionParameter);
            command.ExecuteNonQuery();
            command.Parameters.Clear();
        }
    }
    finally
    {
        db.Database.CloseConnection();
    }
}

static void AddColumnIfMissing(DbCommand command, HashSet<string> columns, string name, string definition)
{
    if (columns.Contains(name)) return;
    command.CommandText = $"ALTER TABLE Jobs ADD COLUMN {name} {definition}";
    command.ExecuteNonQuery();
}
