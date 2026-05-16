package main

import (
    "bytes"
    "encoding/json"
    "log"
    "net/http"
	"time"
	"go-api/middleware" 
    "github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/golang-jwt/jwt/v5"
    "gonum.org/v1/gonum/mat"
)

// LoginRequest es el body del endpoint /login
type LoginRequest struct {
    Username string `json:"username"`
    Password string `json:"password"`
}

// MatrixRequest es el body de entrada: array de arrays de float64
type MatrixRequest struct {
    Matrix [][]float64 `json:"matrix"`
}

// QRResult contiene las matrices Q y R serializadas como [][]float64
type QRResult struct {
    Q [][]float64 `json:"Q"`
    R [][]float64 `json:"R"`
}

/*
	Función de punto de partida de la API
*/
func main() {
	// Inicializamos la variable app como instancia de fiber
    app := fiber.New()

	// ← agregar esto ANTES de cualquier ruta
    app.Use(cors.New(cors.Config{
        AllowOrigins: "http://localhost:4200",
        AllowHeaders: "Origin, Content-Type, Authorization",
        AllowMethods: "GET, POST, OPTIONS",
    }))
	
	// Ruta pública — no requiere token
	app.Post("/login", handleLogin)

    // POST /qr — recibe la matriz, calcula QR y llama a Node.js
    app.Post("/qr", middleware.Protected, handleQR)

	// En el caso de que surgiera un error al desplegar app.listen, se devolverá un mensaje de error en la consola con log.fatal()
    log.Fatal(app.Listen(":8080"))
}

// handleLogin genera un token JWT si las credenciales son correctas
func handleLogin(c *fiber.Ctx) error {
    var req LoginRequest
    if err := c.BodyParser(&req); err != nil {
        return c.Status(400).JSON(fiber.Map{"error": "body inválido"})
    }

    // En producción esto va contra una base de datos con contraseñas hasheadas.
    // Aquí lo simplificamos para el reto.
    if req.Username != "admin" || req.Password != "1234" {
        return c.Status(401).JSON(fiber.Map{"error": "credenciales incorrectas"})
    }

    // Construir el payload del token
    claims := middleware.Claims{
        Username: req.Username,
        RegisteredClaims: jwt.RegisteredClaims{
            // El token expira en 24 horas
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
            IssuedAt:  jwt.NewNumericDate(time.Now()),
        },
    }

    // Firmar el token con HS256 y la SecretKey
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    tokenString, err := token.SignedString(middleware.SecretKey)
    if err != nil {
        return c.Status(500).JSON(fiber.Map{"error": "error generando token"})
    }

    return c.JSON(fiber.Map{"token": tokenString})
}

func handleQR(context *fiber.Ctx) error {
	// declaramos la variable req
    var req MatrixRequest

	// si surgiera un error al momento de asignar el body al puntero de memoria req, entonces se dispara el error de body inválido
    if err := context.BodyParser(&req); err != nil {
        return context.Status(400).JSON(fiber.Map{"error": "body inválido"})
    }

	// Si la matriz es 
    if len(req.Matrix) == 0 {
        return context.Status(400).JSON(fiber.Map{"error": "matriz vacía"})
    }

	// Creamos y asignamos la cantidad de filas a la variable rows
    rows := len(req.Matrix)

	// Creamos y asignamos la cantidad de columnas a la variable cols
    cols := len(req.Matrix[0])

    // Inicializamos la variable flat que guardará el slice de float64 (row-major)
    flat := make([]float64, rows*cols) 

	// Aplanar la matriz a slice de float64 (row-major)
    for i, row := range req.Matrix {
        for j, v := range row {
            flat[i*cols+j] = v
        }
    }

    // Construir la matriz densa de gonum
    A := mat.NewDense(rows, cols, flat)

    // Calcular QR
    var qr mat.QR
    qr.Factorize(A)

	// Creamos las variables Q y R y le asignamos los valores a los punteros
    var Q, R mat.Dense
    qr.QTo(&Q)
    qr.RTo(&R)

    // Serializar Q y R a [][]float64
    qResult := denseToSlice(&Q)
    rResult := denseToSlice(&R)

    // Llamar a la API de Node.js con Q y R
    stats, err := callNodeAPI(qResult, rResult)
    if err != nil {
        return context.Status(502).JSON(fiber.Map{"error": "Node API no disponible", "detail": err.Error()})
    }

    // Devolver Q, R y las estadísticas al cliente
    return context.JSON(fiber.Map{
        "Q":     qResult,
        "R":     rResult,
        "stats": stats,
    })
}

// denseToSlice convierte mat.Dense a [][]float64
func denseToSlice(m *mat.Dense) [][]float64 {
    r, c := m.Dims()
    result := make([][]float64, r)
    for i := range result {
        result[i] = make([]float64, c)
        for j := 0; j < c; j++ {
            result[i][j] = m.At(i, j)
        }
    }
    return result
}

// callNodeAPI envía Q y R a la API Node.js y devuelve las estadísticas
func callNodeAPI(Q, R [][]float64) (map[string]interface{}, error) {
    payload, _ := json.Marshal(QRResult{Q: Q, R: R})

    // "node-api" es el nombre del servicio en docker-compose
    resp, err := http.Post("http://node-api:3000/stats", "application/json", bytes.NewBuffer(payload))
    if err != nil {
        return nil, err
    }
    defer resp.Body.Close()

    var stats map[string]interface{}
    if err := json.NewDecoder(resp.Body).Decode(&stats); err != nil {
        return nil, err
    }
    return stats, nil
}