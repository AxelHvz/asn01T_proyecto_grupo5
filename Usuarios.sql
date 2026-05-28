CREATE TABLE Usuarios (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Nombres NVARCHAR(100) NOT NULL,
    Apellidos NVARCHAR(100) NOT NULL,
    NumeroCarnet NVARCHAR(8) NOT NULL UNIQUE,
    Edad INT NOT NULL
);

INSERT INTO Usuarios (Nombres, Apellidos, NumeroCarnet, Edad)
VALUES 
    ('Axel Francisco', 'Henriquez Vasquez', 'HV230423', 21),
    ('Ricardo Daniel', 'Alfaro Tomasino', 'AT232988', 22);


    SELECT * FROM Usuarios