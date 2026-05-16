package middleware

import (
    "strings"

    "github.com/gofiber/fiber/v2"
    "github.com/golang-jwt/jwt/v5"
)

// SecretKey es la clave con la que firmas y verificas los tokens.
// En producción esto va en una variable de entorno, nunca hardcodeado.
var SecretKey = []byte("mi_clave_secreta_cambiar_en_produccion")

// Claims define la estructura del payload del token JWT.
// jwt.RegisteredClaims incluye campos estándar como ExpiresAt, IssuedAt, etc.
type Claims struct {
    Username string `json:"username"`
    jwt.RegisteredClaims
}

// Protected es el middleware que protege las rutas.
// Verifica que el token JWT sea válido antes de pasar al handler.
func Protected(c *fiber.Ctx) error {
    // 1. Leer el header Authorization
    authHeader := c.Get("Authorization")
    if authHeader == "" {
        return c.Status(401).JSON(fiber.Map{
            "error": "header Authorization requerido",
        })
    }

    // 2. El formato esperado es "Bearer <token>"
    parts := strings.SplitN(authHeader, " ", 2)
    if len(parts) != 2 || parts[0] != "Bearer" {
        return c.Status(401).JSON(fiber.Map{
            "error": "formato inválido, usar: Bearer <token>",
        })
    }
    tokenString := parts[1]

    // 3. Parsear y verificar el token
    claims := &Claims{}
    token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
        // Verificar que el algoritmo sea HMAC (HS256)
        // Esto previene ataques donde se cambia el algoritmo a "none"
        if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
            return nil, fiber.NewError(401, "algoritmo de firma inválido")
        }
        return SecretKey, nil
    })

    // 4. Si el token es inválido o expiró, rechazar
    if err != nil || !token.Valid {
        return c.Status(401).JSON(fiber.Map{
            "error": "token inválido o expirado",
        })
    }

    // 5. Guardar el username en el contexto para usarlo en los handlers
    c.Locals("username", claims.Username)

    // 6. Todo ok — pasar al siguiente handler
    return c.Next()
}