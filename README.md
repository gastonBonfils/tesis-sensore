# sensorE


## Introducción
En este branch se esta desarrollando la parte del código que corresponde a la adquisión y tratamientos de datos principalmente, tambien al envío vía web pero en menor medida dado que existe otra rama en este repositorio que se enfoca mas en este aspecto. 

## Puntos a tener en cuenta 
- En este momento se esta utilizando la placa de desarrollo FRDM-K64

- Para esta primera versión se utilizó la libreria de Mbed 5.15 y un programa de base pŕeviamente hecho por otra persona el cual adaptamos atravez la version de Mbed 5.15

- Se utilizó el IDE de escritorio de Mbed Studio. Se recomienda usar el IDE de Mbed escritorio y no el que esta online dado que anteriormente dio muchos problemas y se perdieron las librerias que se usaron para el programa original. Tambien pueden usarse otros IDES como Visual Code Studio pero hay que hacer una configuración previa de archivos

- Este repositorio solo contiene codigos fuentes del programa principal y pruebas, las librerias NO estan incluidas en el repositorio dado que las mismas son pesadas, pueden bajarse de internet y hay una copia en la maquina de LTRA2 de las librerias usadas en caso de perdida.Se recomienda que con cualquier cosa que no sea codigo fuente y/o documentación estrictamente necesaria se agregue al *.gitignore* 

- Se recomienda tener un CMake armado y probado en caso de que la compilacion por el IDE de Mbed no funcione o de problemas

## Links Utiles

[Pagina Oficial Mbed Studio](https://os.mbed.com/studio/)

[Documentación Mbed 5.15](https://os.mbed.com/docs/mbed-os/v5.15/introduction/index.html)

[GitHub Mbed](https://github.com/ARMmbed/mbed-os)

[Documentacion FRDM-K64](https://os.mbed.com/platforms/FRDM-K64F/)

[GitHub Firmware FRDM-K64F](https://github.com/ARMmbed/DAPLink)

[Instrucciones de Actualización de Firmware FRDM-K64](https://daplink.io/?board=FRDM-K64F)

## Versión de Librerias Mbed Utilizadas 
    versión 5.15

## Estado del proyecto
    En desarrollo de la versión 1.0.0

## Licencia
