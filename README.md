# Sensores de campo eléctrico atmosférico

Los molinos de campo electrostático son sensores capaces de medir el campo eléctrico
presente de manera natural en la atmosfera de nuestro planeta.
Este proyecto consiste en proveer la infraestructura digital para que estos sensores
puedan comunicarse y enviar sus mediciones a traves de la red.

Este trabajo se divide en dos partes:

- Cliente: contiene todo el código que corre dentro de los sensores, desde su interacción con los
  sistemas electrónicos que adquieren las mediciones, hasta la lógica de envío y guardado de datos
- Servidor: contiene la lógica de comunicación sensor-servidor, la base de datos, el backend y el frontend

## Cliente

El cliente consiste en el código que corre dentro de la placa microcontroladora del sensor. Este fue diseñado para trabajar con la placa [FRDM-K64F](https://www.nxp.com/design/design-center/development-boards-and-designs/FRDM-K64F) utilizando el entorno [Mbed OS](https://os.mbed.com/mbed-os/).

## Servidor

El servidor se encuentra divido en tres partes: `sockets`, `backend` y `frontend`. Cada una de estas partes se puede corrrer de manera independiente a la otra y cada una tiene un contenedor de Docker dedicado.

### `sockets`

El componente `sockets` se encarga de la comunicación sensor-servidor, en este se establecen los protocolos de procesamiento de mensajes, comenzando desde la presentación del sensor al servidor con el mensaje de control, luego con el procesado de los mensajes y su calibración y por último con la subida de las mediciones a la base de datos.

### `backend`

La app de `backend` consiste en una app de FastAPI la cual establece la comunicación entre la base de datos y el `frontend`. Consiste principalmente de tres grupos de endpoints:

- de datos (mediciones por fechas, por horas, etc)
- de control (estado actual de los sensores)
- de ajustes (todo lo relacionado a la calibración)

Los datos se formatean de manera que el `frontend` los pueda procesar mejor

### `frontend`

Por último, el `frontend` consite en la interfaz web desde la cual veremos los sensores.
Esta fue desarrollada en React + Vite, utilizando [Echarts](https://echarts.apache.org/) para las componentes de gráficos.
La vista principal es la vista a tiempo real donde podemos observar los datos de los sensores en vivo.
De manera similar, la vista de datos históricos nos muestra los datos en rangos de fechas.
Por último se tiene una pestaña de calibración en donde podemos cargar la calibración de los sensores.
