# Server V3.0

## Resumen del funcionamiento  
El servidor consiste en 2 partes principales  
- Sockets (todo manejado por `socket_handler.py`)  
- Backend (en carpeta `backend` con fastapi)

Ambas partes comparten el código que se encuentra en `db` para acceder a la base de datos común
en la que "Sockets" escribe y "Backend" lee.  

Para "Sockets", "Backend" y la "db" existe un contenedor de docker en el que cada uno corre independientemente del otro.  


## Como correr
Lo ideal es correr todo el código con Docker, pues automatiza el 90% del setup y la instalación de dependencias.  

Si no tenes Docker podes descargarlo siguiendo [este tutorial](https://docs.docker.com/engine/install/ubuntu/#installation-methods)  

Si no esta armada la base de datos, ver [Preparar base de datos con Docker](#preparar-base-de-datos-con-docker)

Todos los comandos para correr se ubican en un `Makefile`.   
Para correr todo de una con ejecutar (estando parado en la carpeta `servidor`):
```
make all
```
Este comando crea los tres contenedores de Docker mencionados previamente y ya empiezan a correr en background.   

Se puede ver lo que se imprime en tiempo real con:
```
make logs
```
Para salir de los logs se puede usar Ctrl+C.

Se puede matar a los contenedores con:
```
make kill-all
```

### Como hostear  
Por ahora usamos el servicio gratuito `serveo`

Para hostear
```
autossh -R lrsr-sensores:80:localhost:8080 serveo.net
```

> El autossh es importante para que no se caiga la conexión

Para modificar la tarea crontab que se encarga de correr ese comando atraves de `setup_up.sh` usar
```
sudo crontab -e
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



### Correr backend
`gaston@lrsrcentral ~/Documentos/exclusivo_server/sensore/servidor (server3.0)$ uvicorn src.main_api:app --host 0.0.0.0 --reload --port 8000`


### Correr frontend

`gaston@lrsrcentral ~/Documentos/exclusivo_server/sensore/frontend (server3.0)$ python3 -m http.server 8080`


### correr en ngrok
[Instalación ngrok](https://ngrok.com/docs/guides/developer-preview/getting-started/)
Agregar authtoken:
```
ngrok config add-authtoken TOKEN
```
(pedir token a gaston)

Correr backend y luego podemos
```
ngrok http --url=master-large-kid.ngrok-free.app 8000
```
Luego en https://master-large-kid.ngrok-free.app/sensores/ tenemos la página.


## Explicación en detalle

### Sockets
Toda la lógica de los sockets ocurre en `sockets/socket_handler.py`. El archivo `main_sockets.py` existe para mantener una consistencia de archivos.  
La lógica en si de los sockets es dentro de todo simple  
1. Inicializar el server (socket de escucha)  
2. Acepta las conexiones que llegan y crea un hilo por conexión
3. Escucha mensajes de la conexión
    - Si todo sale bien va a 4.
    - Si hay 5 errores de timeout seguidos -> desconecta
    - Para los errores mas raros -> desconecta
4. Procesa el mensaje, el mensaje se desecha si:
    - se detecta que es defectuoso (no son 115 bytes)
    - si hay un error en el procesamiento
5. Si todo anduvo bien: los datos se suben a la db

Para lo que es el registro de errores se usa la librería `logging`. El detalle se puede ver en el archivo.  

#### Errores o bugs comunes de sockets
- Llega el último digito de la fecha en otro mensaje  



### Db
La base de datos es un `mysql` atraves de la librería `sqlalchemy`. 
La razón de usar `sqlalchemy` es para facilitar las consultas y posibles migraciones
de db a futuro.  
La carpeta `db` consiste en 4 archivos
- `.env`: dirección de la base de datos
- `declarative_base.py`: archivo encargado de crear la base de datos
Estos dos primeros archivos son simples en si y no proyectan a ser mas grandes a futuro.  

Los otros dos archivos son 
-`models.py`: declaración de tablas/modelos de la db
-`db_manager.py`: intermediario de la db

`models.py` tiene las declaraciones de los modelos de la base de datos. A momento de escribir esto, solo tiene la tabla de `Medicion`. Los campos se pueden ver mejor en el archivo.  

`db_manager.py` actua como intermediario en otros archivos y la db. Consiste en funciones básicas para subir y consultar datos. El detalle se puede ver mejor en el archivo.  


### Backend
El backend es la unidad lógica con la cual se va a comunicar la página web.  
En este backend se utiliza el framework `fastapi` por su simpleza de implementación.  

El backend se inicializa en `main_api.py`. En este archivo se configuran cuestiones del back y se agregan las rutas

El backend consiste en dos carpetas principales: `routes` y `core`
`routes` contiene los endpoints de comunicación, mientras que `core` tiene la funcionalidad que es llamada por el endpoint.  

Al momento de escribir esto, hay pocos archivos y endpoints, pero con el tiempo deberían ir surgiendo mas.  

## Estrucutura de archivos
Estructura de archivos sugerida 
```.
├── configs                 # Carpeta de archivos de configuración
│   ├── Dockerfile          # configuración docker
│   └── requirements.txt    # paquetes necesarios
├── logs                    # carpeta de logs
│   └── socket_logger.log

├── README.md
├── src                     # Carpeta código fuente
│   ├── backend             # Carpeta de organización de backend
│   │   ├── core            # Carpeta donde sucede la lógica para procesos de backend (generación de imagenes por ejemplo)
│   │   └── routes          # Carpeta para rutas del backend (permite mejor organización)
│   │       ├── mediciones.py   # Ruta de mediciones
            ...

│   ├── db                      # Carpeta de funcionalidad de la db (compartida por backend y por sockets)
│   │   ├── db_manager.py       # Funciones para comunicación con la db
│   │   ├── declarative_base.py # inicialización de la db
│   │   └── models.py           # modelos (tablas) utilizadas 

│   ├── main_api.py             # main que corre el back end
│   ├── main_sockets.py         # main que corre los sockets

│   └── sockets
│       └── socket_handler.py   # sockets que se comunican con los sensores

```


### "Bitacora"
La base de datos fue creada desde dbeaver. No existe código para "crear la base de datos" (si para crear las tablas pero es una sola linea).  
Esto no debería ser un problema excepto en el momento que se deba crear otra base de datos.  
