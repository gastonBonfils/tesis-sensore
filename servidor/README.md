# sensorE

Aplicación servidor para el proyecto de Sensor de Campo Electrostático (sensorE). Este programa recibe las mediciones de los sensores electrostáticos remotos, las imprime en pantalla y las registra en un árbol de directorios de logging. El programa acepta configuración de ciertos parámetros, como:
- Puerto de escucha
- Cantidad máxima de clientes
- Frecuencia de impresión de lecturas en pantalla

Para más detalles dirigirse al código fuente de [tcpServer.py](tcpServer.py).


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

## Versión Librerías de Cliente 
Al momento de escribir este README, las versiones de librerías soportadas para el firmware del cliente son las que se enumeran a continuación:

- COMPONENT_ism43362 master:
        
    Commit: b8ace72b465870bffbcbe98a411b148b0163a2b1

    Imported from: https://github.com/ARMmbed/wifi-ism43362/

- mbed-os-5.15:

    Commit: 1a96e6ae26115391cfba3172956857cfcc4815c2

    Imported from: https://github.com/ARMmbed/mbed-os/

## Versión Proyecto
    v2.0
## Estado del proyecto
Versión 2.0 finalizada, sujeta a verificación en campo con posibles correcciones pendientes.
