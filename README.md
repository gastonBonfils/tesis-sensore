# sensorE

Aplicación servidor para el proyecto de Sensor de Campo Electrostático (sensorE). Este programa recibe las mediciones de los sensores electrostáticos remotos y las imprime.


## Obtención de los fuente
```
git clone -b server https://gitlab.com/lrsr_famaf/sensore.git
```

## Modo de uso
Existen dos modos de funcionamiento:
- Modo normal: el servidor recibe mediciones y las muestra indefinidamente
    ```
    $python3 tcpServer.py
    ```
- Modo calibración: se explicita la cantidad de muestras N a adquirir, se realizan N adquisiciones y se frena el proceso para registrar las mismas. Una nueva tanda se obtiene al presionar una tecla.
    ```
    $python3 tcpServer.py -c N
    ```

## Versión
    v1.0
## Estado del proyecto
Trabajando en la v2.0 que incluye el logging de los datos en una estructura de directorios.
