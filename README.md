# sensorE

Aplicación servidor para el proyecto de Sensor de Campo Electrostático (sensorE). Este programa recibe las mediciones de los sensores electrostáticos remotos y las imprime.


## Obtención de los fuente

git clone -b server https://gitlab.com/lrsr_famaf/sensore.git


## Modo de uso
Existen dos modos de uncionamiento:
    - Modo normal: el servidor recibe mediciones y las muestra indefinidamente
    ```
    $python3 tcpServer.py
    ```
    - Modo calibración: se explicita la cantidad de muestras N a adquirir, se realizan N adquisiciones y se frena el proceso para registrar las mismas. Una nueva tanda se obtiene al presionar una tecla.
    ```
    $python3 tcpServer.py -c N
    ```

## Versión
V1.0
## Estado del proyecto
Trabajando en la versión 1.1.
