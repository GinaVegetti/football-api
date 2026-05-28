# Football API - FIFA Players Manager

Aplicación web desarrollada como desafío final de XAcademy/Santex Academy.
El objetivo del proyecto es gestionar un listado de jugadores y jugadoras de FIFA, permitiendo consultar, filtrar, crear, editar, visualizar detalles, descargar información filtrada en CSV y acceder únicamente mediante autenticación.

La aplicación utiliza:

* Backend en Node.js con NestJS.
* Frontend en Angular.
* Base de datos MySQL.
* Sequelize como ORM.
* Docker Compose para levantar toda la solución.
* Autenticación mediante JWT.
* Validaciones en frontend y backend.
* Gráfico radar de skills con Chart.js.

---

## Tabla de contenidos

1. [Descripción funcional](#descripción-funcional)
2. [Tecnologías utilizadas](#tecnologías-utilizadas)
3. [Arquitectura general](#arquitectura-general)
4. [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)
5. [Credenciales de acceso](#credenciales-de-acceso)
6. [Funcionalidades implementadas](#funcionalidades-implementadas)
7. [Endpoints disponibles](#endpoints-disponibles)
8. [Validaciones](#validaciones)
9. [Manejo de errores](#manejo-de-errores)
10. [Decisiones técnicas y funcionales](#decisiones-técnicas-y-funcionales)
11. [Limitaciones conocidas](#limitaciones-conocidas)
12. [Entrega](#entrega)

---

## Descripción funcional

La aplicación permite gestionar información de jugadores de fútbol basada en datasets FIFA masculinos y femeninos.
Los datos provienen de distintas versiones del juego FIFA, por lo que un mismo jugador puede aparecer en varias ediciones con cambios en su edad, club, rating y habilidades.

El sistema permite:

* Iniciar sesión.
* Consultar jugadores masculinos y femeninos.
* Filtrar por nombre, club, posición, nacionalidad y habilidades mínimas.
* Ver el detalle de un jugador por ID.
* Visualizar un gráfico radar con sus skills principales.
* Crear un jugador o jugadora personalizada.
* Editar información de jugadores y jugadoras.
* Descargar el listado filtrado en formato CSV.
* Proteger los endpoints para que no devuelvan información sin autenticación.

---

## Tecnologías utilizadas

### Backend

* Node.js
* NestJS
* TypeScript
* Sequelize
* MySQL
* JWT
* Passport
* class-validator
* class-transformer

### Frontend

* Angular
* TypeScript
* Reactive Forms
* FormsModule
* Chart.js
* HTML
* CSS

### Infraestructura

* Docker
* Docker Compose
* MySQL container
* Backend container
* Frontend container

---

## Arquitectura general

El proyecto se divide en tres servicios principales:

```txt
football-api/
├── backend/      # API REST desarrollada con NestJS
├── frontend/     # Aplicación web desarrollada con Angular
├── docker/       # Scripts SQL e inicialización de base de datos
└── docker-compose.yml
```

### Backend

El backend expone una API REST protegida con JWT.
La lógica principal de jugadores se encuentra en el módulo `players`, que administra tanto jugadores masculinos como femeninos.

### Frontend

El frontend permite navegar visualmente por los datasets, aplicar filtros, consultar detalles, crear y editar jugadores.

### Base de datos

La base de datos MySQL contiene dos tablas principales:

* `players`
* `female_players`

Ambas almacenan información general de los jugadores y sus habilidades.

---

## Cómo ejecutar el proyecto

### Requisitos previos

Tener instalado:

* Docker
* Docker Compose
* Git

### Levantar la aplicación

Desde la raíz del proyecto ejecutar:

```bash
docker compose up -d
```

Esto levanta los siguientes servicios:

* Base de datos MySQL
* Backend NestJS
* Frontend Angular

### Verificar contenedores

```bash
docker ps
```

### Ver logs del backend

```bash
docker logs -f santex_academy_backend
```

### Ver logs del frontend

```bash
docker logs -f santex_academy_frontend
```

### Acceso a la aplicación

Frontend:

```txt
http://localhost:4200
```

Backend:

```txt
http://localhost:3000
```

---

## Credenciales de acceso

Usuario de prueba:

```txt
Usuario: gina
Contraseña: 1234
```

La aplicación requiere iniciar sesión para acceder a la información de jugadores.

---

## Funcionalidades implementadas

### Login

Se implementó una pantalla de login con estilo visual consistente con el resto de la aplicación.

Una vez autenticado, el backend devuelve un token JWT que se utiliza para consumir los endpoints protegidos.

---

### Listado de jugadores

Se implementó una pantalla principal donde se puede elegir entre:

* Jugadores masculinos.
* Jugadoras femeninas.

Cada dataset muestra un listado paginado con tarjetas de jugadores.

Cada tarjeta muestra:

* Nombre.
* Club.
* Posición.
* Nacionalidad.
* Rating.
* Velocidad.
* Tiro.
* Regate.
* Pase.

---

### Filtros

Se implementaron filtros para ambos datasets:

* Nombre.
* Club.
* Posición.
* Nacionalidad.
* Velocidad mínima.
* Tiro mínimo.
* Regate mínimo.
* Pase mínimo.

Los filtros se aplican desde el frontend y consumen endpoints específicos del backend.

---

### Descarga CSV

Se implementó la posibilidad de descargar el listado filtrado en formato CSV.

La descarga funciona para:

* Jugadores masculinos.
* Jugadoras femeninas.

El CSV incluye:

* ID.
* Nombre.
* Club.
* Posición.
* Nacionalidad.
* Rating.
* Velocidad.
* Tiro.
* Regate.
* Pase.

---

### Detalle de jugador

Se implementó una pantalla de detalle para cada jugador o jugadora.

La pantalla muestra:

* Nombre.
* Club.
* Posición.
* Nacionalidad.
* Rating.
* Velocidad.
* Tiro.
* Regate.
* Pase.
* Dataset correspondiente.

---

### Gráfico de skills

En la pantalla de detalle se incorporó un gráfico radar utilizando Chart.js.

El gráfico muestra visualmente:

* Velocidad.
* Tiro.
* Regate.
* Pase.
* Rating.

Esto permite comparar de forma rápida el perfil de habilidades del jugador.

---

### Edición de jugador

Se implementó una pantalla de edición para jugadores masculinos y femeninos.

Permite modificar:

* Nombre.
* Club.
* Posición.
* Nacionalidad.
* Rating.
* Velocidad.
* Tiro.
* Regate.
* Pase.

La edición utiliza formularios reactivos en Angular y validaciones del lado del frontend.

---

### Creación de jugador

Se implementó una pantalla para crear un jugador o jugadora personalizada.

El formulario permite seleccionar el dataset:

* Masculino.
* Femenino.

Y cargar:

* Nombre.
* Club.
* Posición.
* Nacionalidad.
* Rating.
* Velocidad.
* Tiro.
* Regate.
* Pase.

Como parte de la consigna, se creó una jugadora personalizada:

```txt
Nombre: Gina Vegetti
Club: Santex Academy W
Posición: CAM
Nacionalidad: Argentina
Rating: 88
Velocidad: 85
Tiro: 82
Regate: 90
Pase: 87
```

---

## Endpoints disponibles

Todos los endpoints de jugadores están protegidos con JWT.
Para consumirlos se debe enviar el token en el header:

```txt
Authorization: Bearer <TOKEN>
```

---

### Autenticación

#### Login

```http
POST /api/auth/login
```

Body:

```json
{
  "username": "gina",
  "password": "1234"
}
```

Respuesta esperada:

```json
{
  "access_token": "TOKEN_JWT"
}
```

---

## Endpoints de jugadores masculinos

### Obtener listado paginado

```http
GET /api/players?page=1&limit=10
```

---

### Filtrar jugadores

```http
GET /api/players/filter
```

Parámetros disponibles:

```txt
page
limit
name
club
position
nationality
minSpeed
minShooting
minDribbling
minPassing
```

Ejemplo:

```http
GET /api/players/filter?name=messi&club=barcelona&position=RW&nationality=Argentina&minDribbling=80&minPassing=70&page=1&limit=10
```

---

### Obtener jugador por ID

```http
GET /api/players/:id
```

Ejemplo:

```http
GET /api/players/16183
```

---

### Crear jugador masculino

```http
POST /api/players
```

Body:

```json
{
  "name": "Gina Vegetti",
  "club": "Santex Academy",
  "position": "CAM",
  "nationality": "Argentina",
  "rating": 88,
  "speed": 85,
  "shooting": 82,
  "dribbling": 90,
  "passing": 87
}
```

---

### Editar jugador masculino

```http
PATCH /api/players/:id
```

Body:

```json
{
  "club": "Santex Academy FC",
  "rating": 90,
  "speed": 87,
  "shooting": 84,
  "dribbling": 92,
  "passing": 89
}
```

---

### Descargar CSV filtrado masculino

```http
GET /api/players/export/csv
```

Ejemplo:

```http
GET /api/players/export/csv?name=messi&club=barcelona&position=RW&nationality=Argentina&minDribbling=80&minPassing=70
```

---

## Endpoints de jugadoras femeninas

### Obtener listado paginado

```http
GET /api/players/female?page=1&limit=10
```

---

### Filtrar jugadoras

```http
GET /api/players/female/filter
```

Parámetros disponibles:

```txt
page
limit
name
club
position
nationality
minSpeed
minShooting
minDribbling
minPassing
```

Ejemplo:

```http
GET /api/players/female/filter?name=gina&club=Santex&position=CAM&nationality=Argentina&minDribbling=80
```

---

### Obtener jugadora por ID

```http
GET /api/players/female/:id
```

Ejemplo:

```http
GET /api/players/female/181362
```

---

### Crear jugadora femenina

```http
POST /api/players/female
```

Body:

```json
{
  "name": "Gina Vegetti",
  "club": "Santex Academy W",
  "position": "CAM",
  "nationality": "Argentina",
  "rating": 88,
  "speed": 85,
  "shooting": 82,
  "dribbling": 90,
  "passing": 87
}
```

---

### Editar jugadora femenina

```http
PATCH /api/players/female/:id
```

Body:

```json
{
  "club": "Santex Academy Women",
  "rating": 90,
  "speed": 87,
  "shooting": 84,
  "dribbling": 92,
  "passing": 89
}
```

---

### Descargar CSV filtrado femenino

```http
GET /api/players/female/export/csv
```

Ejemplo:

```http
GET /api/players/female/export/csv?name=gina&club=Santex&position=CAM&nationality=Argentina&minDribbling=80
```

---

## Validaciones

### Backend

El backend utiliza `ValidationPipe` junto con DTOs y `class-validator`.

Ejemplo de validación:

* `rating` debe estar entre 1 y 99.
* `speed`, `shooting`, `dribbling` y `passing` deben estar entre 0 y 99.
* Los campos principales son obligatorios al crear un jugador.

Ejemplo de respuesta inválida:

```json
{
  "message": ["rating must not be greater than 99"],
  "error": "Bad Request",
  "statusCode": 400
}
```

### Frontend

El frontend utiliza Reactive Forms para las pantallas de creación y edición.

Se validan:

* Nombre obligatorio.
* Club obligatorio.
* Posición obligatoria.
* Nacionalidad obligatoria.
* Rating entre 1 y 99.
* Skills entre 0 y 99.

---

## Manejo de errores

El backend utiliza códigos HTTP adecuados:

```txt
200 OK
201 Created
400 Bad Request
401 Unauthorized
404 Not Found
```

Ejemplos:

* Si se consulta un endpoint protegido sin token, se devuelve `401 Unauthorized`.
* Si se solicita un jugador inexistente, se devuelve `404 Not Found`.
* Si se envían datos inválidos, se devuelve `400 Bad Request`.

En el frontend se muestran mensajes visuales para:

* Error al cargar jugadores.
* Error al aplicar filtros.
* Error al descargar CSV.
* Error al crear jugador.
* Error al editar jugador.
* Usuario o contraseña incorrectos.

---

## Decisiones técnicas y funcionales

### Separación entre jugadores masculinos y femeninos

La base de datos contiene dos datasets diferenciados, por lo que se decidió trabajar con dos tablas:

* `players`
* `female_players`

A nivel de frontend, el usuario puede seleccionar qué dataset consultar.

---

### Uso de Sequelize

Se utiliza Sequelize como ORM principal para conectar el backend con MySQL.
Para consultas de filtrado, agrupación y exportación se utilizaron consultas SQL ejecutadas mediante Sequelize, ya que permitían resolver con mayor precisión:

* Agrupación de registros históricos.
* Eliminación parcial de duplicados.
* Selección de mejor versión por rating.
* Exportación de listados filtrados.

---

### Agrupación de jugadores repetidos

El dataset contiene múltiples registros de un mismo jugador debido a que provienen de distintas versiones de FIFA.
Para evitar mostrar duplicados exactos en el listado, se implementó una lógica de agrupación que conserva la mejor versión disponible según `overall`.

---

### Preservación del detalle por ID

Aunque el listado intenta mostrar una versión consolidada del jugador, el detalle se consulta por ID.
Esto permite mantener la trazabilidad del registro original en la base de datos.

---

### CSV generado desde backend

La exportación CSV se implementó en el backend para asegurar que el archivo descargado represente exactamente el mismo resultado filtrado que se obtiene desde la API.

---

### Autenticación obligatoria

Todos los endpoints del controlador de jugadores se encuentran protegidos mediante `JwtAuthGuard`.
Esto garantiza que la información de jugadores no sea accesible sin login.

---

### Gráfico radar

Se eligió un gráfico radar para representar las skills principales porque permite comparar visualmente varias habilidades en una sola vista.

---

## Limitaciones conocidas

### Calidad de datos

La base contiene algunos registros con problemas de encoding o nombres inconsistentes.
Por ejemplo, pueden aparecer variantes como:

```txt
Lionel Andrés Messi Cuccittini
Lionel Andrs Messi Cuccittini
```

Esto proviene de la fuente original de datos.
La aplicación implementa normalización parcial y agrupación para reducir duplicados, pero se decidió no modificar masivamente la base para preservar los datos originales.

---

### Registros históricos

La base contiene información de FIFA entre distintas versiones.
Por este motivo, algunos jugadores pueden haber tenido múltiples clubes, posiciones o ratings a lo largo del tiempo.

La aplicación muestra en el listado la mejor versión disponible según rating.

---

## Pruebas rápidas con cURL

### Login

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{"username":"gina","password":"1234"}' | sed -E 's/.*"access_token":"([^"]+)".*/\1/')
```

### Consultar jugadores masculinos

```bash
curl "http://localhost:3000/api/players?page=1&limit=5" \
-H "Authorization: Bearer $TOKEN"
```

### Consultar jugadoras femeninas

```bash
curl "http://localhost:3000/api/players/female?page=1&limit=5" \
-H "Authorization: Bearer $TOKEN"
```

### Probar endpoint protegido sin token

```bash
curl "http://localhost:3000/api/players?page=1&limit=5"
```

Respuesta esperada:

```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

### Descargar CSV femenino

```bash
curl -L "http://localhost:3000/api/players/female/export/csv?name=gina&club=Santex&position=CAM&nationality=Argentina&minDribbling=80" \
-H "Authorization: Bearer $TOKEN" \
-o female-players-filtered.csv
```

### Descargar CSV masculino

```bash
curl -L "http://localhost:3000/api/players/export/csv?name=messi&club=barcelona&position=RW&nationality=Argentina&minDribbling=80&minPassing=70" \
-H "Authorization: Bearer $TOKEN" \
-o players-filtered.csv
```

---

## Entrega

Para la entrega se debe subir el desarrollo a un repositorio personal de GitHub y compartir el acceso de lectura con los usuarios indicados por la consigna.

Usuarios a invitar:

```txt
lorenzo-santex
manuvarelsantex
drodriguez-santex
razielsantex
luupesado
gastonnieto3211
mbergallosantex
```

Además, se debe cargar el link del repositorio en el formulario de entrega correspondiente.

---

## Estado final de funcionalidades obligatorias

| Requisito                  | Estado       |
| -------------------------- | ------------ |
| Backend Node.js            | Implementado |
| Frontend Angular           | Implementado |
| MySQL                      | Implementado |
| ORM Sequelize              | Implementado |
| Docker Compose             | Implementado |
| Login                      | Implementado |
| Endpoints protegidos       | Implementado |
| Listado paginado           | Implementado |
| Filtros                    | Implementado |
| CSV filtrado               | Implementado |
| Detalle por ID             | Implementado |
| Gráfico de skills          | Implementado |
| Edición                    | Implementado |
| Creación de jugador propio | Implementado |
| Validaciones frontend      | Implementado |
| Validaciones backend       | Implementado |
| Manejo de errores          | Implementado |
| Documentación              | Implementado |
