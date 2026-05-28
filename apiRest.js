const http = require('http');
const sql = require('mssql');

const port = process.env.PORT || 3000;

// Configuracion de la base de datos SQL en Azure (credenciales)
const dbConfig = {
    user: 'HV230423',
    password: 'NuevaContrasena_',
    server: 'axel-server.database.windows.net',
    database: 'proyectov1',
    options: {
        encrypt: true,
        enableArithAbort: true
    }
};

const server = http.createServer(async (req, res) => {
    // Permisos CORS (importante, sino el navegador bloquea la conexion)
    const cabecerasCORS = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'OPTIONS, GET, POST, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    };

    if (req.method === 'OPTIONS') {
        res.writeHead(204, cabecerasCORS);
        res.end();
        return;
    }

    // OBTENER USUARIOS (GET) Para llenar la tabla
    if (req.url.includes('/api/usuarios') && req.method === 'GET') {
        try {
            await sql.connect(dbConfig);
            const result = await sql.query('SELECT Id, Nombres, Apellidos, NumeroCarnet, Edad FROM Usuarios');
            res.writeHead(200, cabecerasCORS);
            res.end(JSON.stringify(result.recordset));
        } catch (err) {
            console.error('Error GET:', err);
            res.writeHead(500, cabecerasCORS);
            res.end(JSON.stringify({ error: 'Error interno del servidor' }));
        }
    }
    // CREAR USUARIO (POST) Para el formulario
    else if (req.url.includes('/api/usuarios') && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });

        req.on('end', async () => {
            try {
                const data = JSON.parse(body);
                await sql.connect(dbConfig);
                const request = new sql.Request();

                request.input('Nombres', sql.NVarChar, data.Nombres);
                request.input('Apellidos', sql.NVarChar, data.Apellidos);
                request.input('NumeroCarnet', sql.NVarChar, data.NumeroCarnet);
                request.input('Edad', sql.Int, data.Edad);

                await request.query('INSERT INTO Usuarios (Nombres, Apellidos, NumeroCarnet, Edad) VALUES (@Nombres, @Apellidos, @NumeroCarnet, @Edad)');

                res.writeHead(201, cabecerasCORS);
                res.end(JSON.stringify({ message: 'Usuario creado exitosamente' }));
            } catch (err) {
                console.error('Error POST:', err);
                res.writeHead(500, cabecerasCORS);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
    }
    // ELIMINAR USUARIO (DELETE) Para el boton eliminar
    else if (req.url.includes('/api/usuarios') && req.method === 'DELETE') {
        try {
            const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
            const id = urlObj.searchParams.get('id');

            if (!id) throw new Error("Se requiere un ID para eliminar");

            await sql.connect(dbConfig);
            const request = new sql.Request();
            request.input('Id', sql.Int, id);
            await request.query('DELETE FROM Usuarios WHERE Id = @Id');

            res.writeHead(200, cabecerasCORS);
            res.end(JSON.stringify({ message: 'Usuario eliminado' }));
        } catch (err) {
            console.error('Error DELETE:', err);
            res.writeHead(500, cabecerasCORS);
            res.end(JSON.stringify({ error: err.message }));
        }
    }
    // RUTA NO ENCONTRADA (Cualquier otra cosa (excepcion))
    else {
        res.writeHead(404, cabecerasCORS);
        res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
    }
});

server.listen(port, () => {
    console.log(`API ejecutándose en el puerto ${port}`);
});