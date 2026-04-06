# Server V3.0

## Resumen

El servidor consiste en 3 partes principales

- Sockets (todo manejado por `socket_handler.py`)
- Backend (en carpeta `backend` con fastapi)
- Frontend (en carpeta `frontend_nuevo`)

Las dos primeras partes comparten el código que se encuentra en `db` para acceder a la base de datos común
en la que "Sockets" escribe y "Backend" lee.
Ademas comparten la carpeta `ajustes` con todas las funciones de procesamiento de funciones de calibración

Para "Sockets", "Backend", "Frontend" y la "db" existe un contenedor de docker en el que cada uno corre independientemente del otro.

## Como correr

Lo ideal es correr todo el código con Docker, pues automatiza el 90% del setup y la instalación de dependencias (NO se sugiere correr local).

Si no tenes Docker podes descargarlo siguiendo [este tutorial](https://docs.docker.com/engine/install/ubuntu/#installation-methods)

Si no esta armada la base de datos, ver [Preparar base de datos con Docker](#preparar-base-de-datos-con-docker)

Todos los comandos para correr se ubican en un `Makefile`.  
Para correr todo de una con ejecutar (estando parado en la carpeta `servidor`):

```
make all
```

Este comando crea los cuatro contenedores de Docker mencionados previamente y ya empiezan a correr en background.

Se puede ver lo que se imprime (en el contenedor de `sockets`) en tiempo real con:

```
make logs
```

Para salir de los logs se puede usar Ctrl+C.

### Otros comandos

Para ver los otros contenedores usar:

```
make back-logs
make front-logs
```

Para levantar contenedores individuales usar

```
# correr contenedor sockets
make compose-sock

#
make compose-back

#
make compose-front
```

Se puede matar a los contenedores con:

```
make kill-all
```

### Posibles fallos

## Preparar base de datos con Docker

Si es la primera vez que se ejecuta en un nuevo servidor es posible que la base de datos no este preparada. Para ello primero hay que crear un archivo `.env` en la carpeta `db`.

Se puede hacer a mano o sino siguiendo estos comandos estando parado en la carpeta `servidor`:

```bash
echo 'DB = "mysql+mysqlconnector://root:2025sensore_lrsr@my-mysql:3306/sensore"' > src/db/.env
```

Este archivo existe para mantener seguridad en la base de datos

> la verdad que medio rebuscado esto

## Explicación en detalle

### Db

La base de datos es un `mysql` atraves de la librería `sqlalchemy`.
La razón de usar `sqlalchemy` es para facilitar las consultas y posibles migraciones
de db a futuro.  
La carpeta `db` consiste en 4 archivos

- `.env`: dirección de la base de datos
- `declarative_base.py`: archivo encargado de crear la base de datos
  Estos dos primeros archivos son simples en si y no proyectan a ser mas grandes a futuro.

Los otros dos archivos son -`models.py`: declaración de tablas/modelos de la db -`db_manager.py`: intermediario de la db

`models.py` tiene las declaraciones de los modelos de la base de datos. A momento de escribir esto, solo tiene la tabla de `Medicion`. Los campos se pueden ver mejor en el archivo.

`db_manager.py` actua como intermediario en otros archivos y la db. Consiste en funciones básicas para subir y consultar datos. El detalle se puede ver mejor en el archivo.

### Backend

El backend es la unidad lógica con la cual se va a comunicar la página web.  
En este backend se utiliza el framework `fastapi` por su simpleza de implementación.

El backend se inicializa en `main_api.py`. En este archivo se configuran cuestiones del back y se agregan las rutas

El backend consiste en dos carpetas principales: `routes` y `core`
`routes` contiene los endpoints de comunicación, mientras que `core` tiene la funcionalidad que es llamada por el endpoint.

Al momento de escribir esto, hay pocos archivos y endpoints, pero con el tiempo deberían ir surgiendo mas.
