-- Geeft een geregistreerde gebruiker lokaal de rol Editor of Admin.
-- Gebruik: vul hieronder het e-mailadres en de rol in en voer het script uit in SSMS op PortfolioDb.
-- Log daarna opnieuw in met dat account, anders staat de nieuwe rol nog niet in de cookie.

DECLARE @Email NVARCHAR(256) = '<email van de gebruiker>';
DECLARE @Rol   NVARCHAR(256) = 'Editor';   -- of 'Admin'

INSERT INTO AspNetUserRoles (UserId, RoleId)
SELECT u.Id, r.Id
FROM AspNetUsers u, AspNetRoles r
WHERE u.Email = @Email
  AND r.Name  = @Rol
  AND NOT EXISTS (SELECT 1 FROM AspNetUserRoles ur WHERE ur.UserId = u.Id AND ur.RoleId = r.Id);

-- Controle: welke gebruiker heeft welke rol?
SELECT u.Email, r.Name AS Rol
FROM AspNetUserRoles ur
JOIN AspNetUsers u ON u.Id = ur.UserId
JOIN AspNetRoles r ON r.Id = ur.RoleId;
