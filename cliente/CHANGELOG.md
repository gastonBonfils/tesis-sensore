# Changelog
Todos los cambios importantes del firmware del cliente se documentarán en este archivo.


El formato se basa en [Mantener un registro de cambios](https://keepachangelog.com) y este
proyecto se adhiere al [Control de versiones semántico](https://semver.org).

## [1.0] - 2023-11-07
### Added
- Loging de mediciones
- Modo normal / calibración
- Handshaking cliente-servidor
- Cliente no posee persistencia
- Cliente posee todo el código básico reestructurado y documentado


## [2.0] - 2024-xx-xx
### Added
- Archivo "Changelog.md" para registrar cambios importantes

- Almacenamiento SD en una bbdd local de todos los datos que se vayan recogiendo en una particion tipo Fat

- Almacenamiento SD para retener datos en una particion littleFs que no se pudieron enviar por internet por algun motivo y que luego cuando reestablesca la conexion puedan enviarse

- Sensado de voltaje

- Id Identificador de cada equipo

- Nro de serie en hexadecimal de cada microcontrolador

- Conexion a NTP para configuracion de hora de la placa y resincronizacion con el NTP cada cierta cantidad de datos enviados(sujeto a modificacion) para correciones de tiempo. Cuenta con 3 opciones de NTP en caso de fallo de alguno

- Reconexiòn al servidor cada cierta cantidad de datos recogidos y guardados en la memoria Sd en caso de corte de internet

- Informacion de si hay o no un error con la memoria SD

- Medicion de la velocidad en rpm del motor

- Medicion de Temperatura interna del dispositivo

- Wachdog en el cliente para reinicio en caso de error

- Cada dato enviado lleva la fecha en el momento que se genero.

- Semi apagado automatico en caso de que el voltaje baje de cierto valor. Semi dado que no se apaga en si la placa sino que apaga el motor,duerme un tiempo, se despierta y revisa si el voltaje ya se reestablecio a un valor normal, en dicho caso vuelve a funcionar

### Changed
- Refactorizacion de Codigo en librerias

- Cada dato enviado al servidor  es una cadena string compuesta por todas las mediciones que componen el dato y cada medicion esta separada por una "|" en la cadena string

- Cambios del hardware(mirar documentacion del drive)

- Algoritmo de procesamiento para determinar la poscion de la paleta y el signo(Asociado a la modificacion que se hizo en la paleta sensora del motor, ver informe del proyecto para mas detalle de dicha modificacion)

- Algoritmo de procesamiento para determinar el 
### Removed
### Fixed
- Codigo de Arranque suave del motor