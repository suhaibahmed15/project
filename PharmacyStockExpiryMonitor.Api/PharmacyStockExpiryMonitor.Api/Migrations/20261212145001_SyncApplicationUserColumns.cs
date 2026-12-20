using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PharmacyStockExpiryMonitor.Api.Migrations
{
    /// <inheritdoc />
    public partial class SyncApplicationUserColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                IF COL_LENGTH('AspNetUsers', 'ConcurrencyStamp') IS NULL
                    ALTER TABLE [AspNetUsers] ADD [ConcurrencyStamp] nvarchar(max) NULL;
                IF COL_LENGTH('AspNetUsers', 'PhoneNumber') IS NULL
                    ALTER TABLE [AspNetUsers] ADD [PhoneNumber] nvarchar(max) NULL;
                IF COL_LENGTH('AspNetUsers', 'SecurityStamp') IS NULL
                    ALTER TABLE [AspNetUsers] ADD [SecurityStamp] nvarchar(max) NULL;
                IF COL_LENGTH('AspNetUsers', 'RoleId') IS NULL
                    ALTER TABLE [AspNetUsers] ADD [RoleId] int NULL;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                IF COL_LENGTH('AspNetUsers', 'RoleId') IS NOT NULL
                    ALTER TABLE [AspNetUsers] DROP COLUMN [RoleId];
                IF COL_LENGTH('AspNetUsers', 'ConcurrencyStamp') IS NOT NULL
                    ALTER TABLE [AspNetUsers] DROP COLUMN [ConcurrencyStamp];
                IF COL_LENGTH('AspNetUsers', 'PhoneNumber') IS NOT NULL
                    ALTER TABLE [AspNetUsers] DROP COLUMN [PhoneNumber];
                IF COL_LENGTH('AspNetUsers', 'SecurityStamp') IS NOT NULL
                    ALTER TABLE [AspNetUsers] DROP COLUMN [SecurityStamp];
            ");
        }
    }
}
