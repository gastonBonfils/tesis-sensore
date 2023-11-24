## Introducción
Rama cliente del programa donde se integran todos los cambios en lo que respecta al cliente(placa FRDM-K64)
## Comando para clonar esta rama
    git clone -b client https://gitlab.com/lrsr_famaf/sensore.git

## Archivos Importantes
- source/main.cpp: Contiene el programa principal
- source/particionar_correctamente.cpp.bak: Programa AUXILIAR(no necesariamente se usa) para particionar una sd con dos particiones, una littleFs con 1/4 del espacio de la sd y otra Fat con el espacio restante de la sd es decir con 3/4. Dicho programa solo se utiliza si no cuenta con una memoria Sd previamente formateada como se pide, revise el punto 6 de la seccion "Puntos a tener en cuenta" para mas informacion
## Puntos a tener en cuenta 
1. En este momento se esta utilizando la placa de desarrollo FRDM-K64

2. Para esta versión se utilizó la libreria de Mbed 5.15

3. Se utilizó el IDE de escritorio de Mbed Studio. Se recomienda usar el IDE de Mbed escritorio y no el que esta online dado que anteriormente dio muchos problemas y se perdieron las librerias que se usaron para el programa original. Tambien pueden usarse otros IDES como Visual Code Studio pero hay que hacer una configuración previa de archivos

4. Este repositorio solo contiene codigos fuentes del programa principal y pruebas, las librerias NO estan incluidas en el repositorio dado que las mismas son pesadas, pueden bajarse de internet y hay una copia en la maquina de LTRA2 de las librerias usadas en caso de perdida.Se recomienda que con cualquier cosa que no sea codigo fuente y/o documentación estrictamente necesaria se agregue al *.gitignore* 

5. Se recomienda tener un CMake armado y probado en caso de que la compilacion por el IDE de Mbed no funcione o de problemas

6. Se nececita contar con una Sd previamente formateada con dos particiones, una particion que sea littleFs y otra Fat. Dichas particiones tiene que tener el nombre de "lfs" para la particion de littleFS y "fat" para la particion de fat. Si no cuenta con una Sd con estas condiciones siga los siguientes paso:
    1. Quite la terminacion .bak del archivo llamado particionar_correctamente.cpp.bak y agregue la misma terminacion al main.cpp, ambos archivos estan en la carpeta llamada source

    2. Cargue el programa particionar_correctamente.cpp en la placa k64f con la sd previamente conecta
    
    3. El programa le ira tirando mensajes en pantalla de como va el proceso, espere a que le muestre un mensaje que diga "Listo" y ya estaria terminada la particion, se recuerda que puede llegar a fallar por lo cual revise los mensajes en pantalla, si se formateo correctametne le va mostrar un mensaje diciendo que el formateo de cada particion fue exitoso


## Links Utiles

[Pagina Oficial Mbed Studio](https://os.mbed.com/studio/)

[Documentación Mbed 5.15](https://os.mbed.com/docs/mbed-os/v5.15/introduction/index.html)

[GitHub Mbed](https://github.com/ARMmbed/mbed-os)

[Documentacion FRDM-K64](https://os.mbed.com/platforms/FRDM-K64F/)

[GitHub Firmware FRDM-K64F](https://github.com/ARMmbed/DAPLink)

[Instrucciones de Actualización de Firmware FRDM-K64](https://daplink.io/?board=FRDM-K64F)

## Versión de Librerias Mbed Utilizadas 
    versión 5.15

## Estado del Proyecto
    Desarrollando la v2.0
# Nuevas caracteristicas
 - Refactorizacion del codigo principalmente para limpiar el main.cpp y reacomodar funcionalidades den librerias.cpp de las siguientes cosas
    - Motor
    - Conexion,cliente TCP y envio de datos
 - Memoria SD para hacer backup de los datos en una bbdd en una particion Fat para que pueda ser leida en windows y/o linux
 - Memoria SD para retener datos en una particion littleFs que no se pudieron enviar por internet por algun motivo y que luego cuando reestablesca la conexion puedan enviarse
 - Un campo que indica si hay un error grave en la memoria sd al inicio del programa
 - Cada dato enviado lleva la fecha en el momento que se genero. La fecha de la placa se sincroniza con un ntp, ademas de que cuenta con 3 opciones de ntp en caso de que alguno de esos tres este caido.
 - Se incluyo la velocidad de giro en nrpm del motor en el dato
 - Resincronizacion de la hora de la placa y una copia de la bbdd de la memoria sd cada un mes aproximadamente
 -Intento de reconexion al servidor en caso de que este caida la conexion cada cierto tiempo
 - Se incluyo el nro de serie de la placa(se debe configurar manualmente en el archivo main.h)
 - "Apagado" automatica en caso de que la tension baje de un cierto umbral, el valor de dicho umbral se puede modificar en el archivo main.h en la constante llamada "voltApagado"
 - Se incluyo un Id de indentificacion(que no es lo mismo que el numero de serie)

## Licencia
