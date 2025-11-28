# Bitacora

## 03/10 VALIDACION DE AJUSTES

Ahora si le pasas un simboloro raro o una `,` te dice nao nao

### Estructura de archivos

Cambio para que los archivos sean

```
-- ajustes
-- backend
-- sockets
```

De manera tal que ajustes actua como una biblioteca comun y se guardan ahi los archivos.

## 01/10 Nuevos nuevos ajutes

El plan ahora es usar la libreria `sympy` para cargar las funciones de calibración. Esta librería permite cargar funciones simbolicas de manera directa
Por ejemplo si tengo la string `"x**2 + x + 5 "` eso se interpreta como lo esperamos.

Requerimientos:

1. Poder cargar funciones por partes
2. Que se actualice a tiempo real (es decir, si cargo un nuevo ajuste entonces no tengo que reiniciar el servidor) (y que si reinicio no se pierde)
3. Probar desde el front

MIS IDEAS  
Para 1. se puede definir usar piecewise y por 2. tengo que guardarlos de alguna manera. Mi idea es hacer un json similar a los que tenia antes del estilo

```

    {
        "ajuste_canal_tiempo_tormenta" : [

            {"expression": "x*10", "condition": "True?"},
        ],
        "ajuste_canal_tiempo_bueno" : [
            {"expression": "x*10", "condition": "(-100<x) & (x<100)"},
            {"expression": "x*2", "condition": "(x>100) | (x<-100)"},
            ...
        ]
    }
```

luego se levanta en cada aplicada de ajuste.  
Para procesarlo mi idea es

```
input del front --> validar --es valido?--> crear json
```

Donde si no es valido se rebota

Para 3. la idea sería similar pero despues de validar se generan los valores y se devuelven para ser usado en el grafico

## 15/09 NUEVOS AJUSTES

Nuevo tipo de ajuste. La formula basica es

```
Sea x_canal el dato crudo del molino

x_final = B * P(x_canal) + A

donde P es el polinomio de ajuste de campo clasico
```

La implementacion es agregar a los json

```
...
    "ajuste_lineal_canal_tormenta" : {
        "parametros" : [
            2,
            1
        ]
    },
    "ajuste_lineal_canal_tiempo_bueno" : {
        "parametros" : [
            0.5,
            -15
        ]
    }
    ...
```

Y se aplicar posterior al ajuste de campo

## 02/09

Estuve emprolijando todo el código. Borrando archivos que ya definitivamente no son usados o modificando imports que no se usan etc.  
Quedan pendientes algunos archivos de ordenar/borrar (la pag de ajustes viejos, el codigo de los sockets, la ruta de `mediciones.py`)

## 12/08 Cosas del front

Estuve centralizando el `GraficoEcharts.jsx` para que sea el principal actor de graficos. De esta manera es usado para el grafico tiempo real, grafico entre fechas y grafico full.

## 11/08

### Cambios en back/db/etc

Se cambia el tipo de id a int y se usan cada tanto casteos a int.  
Se inicializa la fila de control en el handle_first_msg

## 07/08

CAMIBOS EN LA ESTRUCTURA DE LOS SOCKETS  
Intenciones de los cambios

- minimizar los archivos a modificar en caso de cambiar la cant de datos
- Hacer mas lejible el main de los sockets
  - tiene como 600 lineas y demasiado "overhead"

EXPLICACION  
dicts_to_db.py arma diccionarios de datos, luego msg_to_data.py se encarga
de interpretar estos diccionarios accediendo directo a la db.  
La interpretacion es siempre sujeta a cambio

### Tema request front (INDICES)

<!-- La siguiente consulta (con no se que indices) es rapida -->

Crear un indice solo en `fecha_recibido` optimiza la consulta
`EXPLAIN SELECT * FROM Medicion WHERE molino_id_bin = 55 AND fecha_recibido > '2025-08-07 11:50:00' AND fecha_medida > '2025-08-07 11:50:00';`

Crear solo en `fecha_medida` optimiza la consulta
`EXPLAIN SELECT * FROM Medicion WHERE molino_id_bin = 55  AND fecha_medida > '2025-08-07 10:50:00';`

Luego el indice `CREATE INDEX idx_id_fecha_medida ON Medicion (molino_id_bin, fecha_medida DESC);` optimiza la consulta de control.

```
EXPLAIN SELECT c.*, (     SELECT MAX(m.fecha_medida)     FROM Medicion m     WHERE m.
molino_id_bin = c.molino_id_bin ) AS ultima_fecha_recibida FROM Control c WHERE c.molino_id_bin =
55 LIMIT 1;
```

### Rutas/back/front

Que datos necesito?

- Obtener ultimas N horas de fecha_medida. Parametros: `molino_id` y `horas`
- Obtener datos desde fecha_recibido. Parametros `molino_id`, `fecha_recibido` y `horas` (para limitar por fecha_medida, ya que me pueden llegar datos muy viejos que se mandaron recien)

Idealmente pasamos TODOS Los datos y usamos un toggle para cuales mostrar. Luego la pag principal tiene hardcodeado false.

- Obtener datos por fecha_medida entre dos fechas. Parametros: `molino_id`, `fecha_inicio`, `fecha_fin`

Listo. El front anda como esperado en el tema del polling. Cierro boliche.

Por ahora queda hardcodeado que la vista normal use los valores ajustados  
El plan va a ser la pag full que solo cambie una flag que le diga que usar

## 08/07

Cambia el sistemas de ajuste. Para el ajuste de temperatura se agrega la distincion entre salida negativa o positiva.
Dento de esta se encuentra un valor base. El calculo final queda como:

```
Con T=tempratura
y   C=canal

Si T esta dentro del rango base
x_final = valor_base

Sino
x_final = valor_base + (C - P(50))

```

En periodo de transición hago que si no estan los ajustes actualizados que use los viejos.

## 04/07

Modifiqué el código de los sockets para que ignore los mensajes "Defectuosos" (eso es algo a trabajar)

## 03/07 cliente

tuve que hacer

```
mbep deploy
```

para que se bajen las librerias

### QUILOMBO PARA PRINTEAR

se ve que es un tema de permisos. Lo que me anda es hacer

```
sudo screen /dev/ttyACM0 9600
```

Para cerrar eso haces `Ctrl + A`, luego `K`

Para darme perimosos

```
sudo usermod -a -G dialout $USER
```

## 03.07

coso de los ajustes:  
Ahora se puede subir desde el front.  
Falta:

- mejor feedback de que se subió el coso

Funciona tomando el sensorId y el json. El back va a ver si ya existe un archivo con ese nombre.

- Si existe: crea un archivo "Backup" por las dudas
- Si no existe: lo crea y ya

Por otro lado, tuve que agregar un volumen para la sincronizacion de archivos de offsets.
Lo que pasabá era qeu si yo cargaba un ajuste desde el front, este se guardaba en el docker del back
(y pensandolo bien, no se si en el los sockets tambien... no lo probé jiji).
El problema principal es que si reiniciabas el server, perdias lo que subias.  
Creando el volumen los archivos se sincronizan instant. Algunos efectos:

- Cambiar un archivo de ajustes a mano (borrarlo, cambiar numeros) da efectos instantaneos
- Ahora si cuando cargas un archivo se guarda (pasa derecho a tu directorio local)

Lo declaro como listo

## 02/07

tuve todo el dia con el coso de los ajustes  
Un par de cosas a notar:

- Los graficos de temperatura no estan presentes
- Si el x de temp esta fuera de rango hace id, pero deberia ser constante 0 (en el back anda bien)

## 01/07

indexe la tabla en (fecha_medida) y anda a los pedos ahora

En db_control_algo_algo.py # voy a hacer una truchada # en teoria es ultima fecha recibida (si lo pensas es correcto # ya que tamos hablando del uptime del molino, no del ultimo dato) # pero como los molinos no viajan en el tiempo (por ahora) # voy a poner ultima fecha_medida

AHORA SI  
Hay dos indices

`CREATE INDEX idx_molino_fecha ON Medicion (molino_id_bin, fecha_medida);`  
y  
`CREATE INDEX idx_fecha_medida ON Medicion (fecha_medida);`

## 27/06 pagina muy lerda

```
Tiempo en obtener la data: 2.50 segundos
// aca no se puede hacer nada

Tiempo en obtener intervalos: 2.87 segundos
// aca optimizar el tema

Tiempo para obtener la ultima fecha recibida: 2.18 segundos
  Tiempo en obtener control info: 2.18 segundos
// para un fix choto, lo dejo en null asi tarda nada

Tiempo en formatear los datos: 0.00 segundos
//insignifcante

Tiempo getBetweenHours: 7.54 segundos
// tiempo total

```

## 24/06

colgué en hacer la bitacora  
Hoy hice:

- pag de graficos entre fechas muy a medio pelo

Deberia hacer:

- terminar el tema de los polinomios

## LISTA TAREAS DE JUNIO

Cosas para hacer:

- [x] Loading y error en home
- [ ] Loading y error en vista grafico (y en cada componente)
  - [x] grafico
  - [x] temp rpm
  - [x] max y min
  - [ ] control
- [x] arreglar el tema del layout y doble scroll
- [x] Ver el tema de centralizar la request de la vista de los gráficos
  - es posible que no se pueda por la cuestión de los datos nuevos, no se
- [ ] Mejorar la usabilidad de los semaforos
  - [ ] mostrar para elegir solo molinos que tengan sentido
  - [ ] si yo estoy en s1 y hago click a s2 me manda a s2 y me deja a s1 en el semaforo
  - [ ] temp rpm en vivo (que se vea)
- [ ] Rework visual (muy amplio este)
- [ ] Cuestiones visuales del home

  - [ ] Agreagr un "no hay bichos" si la request es vacia

  - [ ] Decidir bien que datos mostrar y como
  - [ ] Mejorar la estetica general
    - [ ] Organizar mejor los datos
    - [ ] Poner en gris los molinos apagados
    - [ ] Hover de la manito jij

- [ ] comentar mejor todo

- [ ] Capaz hacer el grafico "pro" (preguntar a leandro sus necesidades y la aprobación de denis)

- [ ] en la pag vieja, ver el tema de hacer un ajuste post-subida de datos. Es decir, tener tanto la posibilidad de ver el grafico: sin ajuste, con ajuste con los datos ya ajustados o ajustar datos viejos

## 13/06

Los datos de control llegan por el store. Ahora vemos uptime y se pone gris el grafico si esta apagado

## 12/06

Empiezo con la pagina para cargar los ajustes de molino.

## 11/06

Termino de centralizar la api y me pongo con cosas mas detalle

Listo temp y rpm sincronizado. Esto incluye cambio en el back

La logica de los datos de intervalos se tiene que hacer si o si en el back, ya que
el front solo tiene los datos de las horas que seleccionemos ∴ es necesario paasar
un "interval_data" en la request principal.

Los datos de intervalos estan listos. Deberia ponerme a hacer una reorganizacion del back y las rutas que tan full desastre

### LOGICA DE LOS NULLS.

Dentro de GraficoEcharts.jsx se declara la funcion rellenarNulls. Lo que hace es tomar los datos y ver si la diferencia es mayor a un min entonces agrega nulls ahi. Esto anda bien.  
El problema es cuando se cae para datos actuales. En este caso se agregan nulls hasta la fecha actual + 5 mins (dependendiendo de las horas que veamos) pero cuando el polling no devuelve nada, el grafico no se actualiza ∴ no se va corriendo el gráfico con espacios vacios. Una posible solucion es pasar el rellenado de nulls a otra parte, de manera tal que al grafico le llegen "nuevos datos" y se vea obligado a actualizarse.

## 10/06

Me di cuenta que mandé mocaso con el tema de los ajustes culpa del excel (!!!)

Me puse a ver el tema de centralizar la request de los datos pero la verdad que el diseño de eso es muy estresandte
y me esta poniendo bastante nervioso, sumado a los martillazos de arriba.

Me voy a poner a ver el redondeo
LISTO

TEMA API CENTRALIZADA:
Ya deberia andar, pero faltaria los datos de temperatura, rpm y calcular el max y min

Dejé preparado la variable donde poner el dato de intervalos

Manana expandir la API (o sea tocar el back) y completar con los nuevos datos

## 28/05

SUPERCAJA AL RESCATE

En vez de hacer bien las cosas decidi crear la componente SuperCaja que rodea a toda view
y lo hace de manera consistente y mantiene el fondo gradiente celeste que tanto me gusta.

La super caja compone la topbar y a una caja que mantiene consistentes las cosas.

El layout es para volarlo a la bosta

## 27/06

Cosas pendientes para la prox:

Generales:

- Cambiar los colores
- VER EL TEMA DE LA BARRA DE ARRIBA Y EL SCROLL INNECESARIO
- Ver de pasarle los datos al grafico

Dasboard/home:

- Hacer lindo el dashboard
- Agregar boton de refresh

Vista de graficos:

- Arreglar un poco el diseño
  - cambiar la cajita temp rpm
  - cambiar la cajita de intervalos
  - cambiar la cajita de alertas y controles
- Ver el tema de que los colores cambien como advertencia
  - rpm bajo -> color mas rojo
  - temperatura rara -> color mas raro

Cosas a hacer

- [x] endpoint dashboard
- [x] cajita de dashboard
- [x] layout de dashboard

DASHBOARD!!!
Es decir, la pag home donde podes seleccionar que sensor queres ver.

Info a mostrar:

- tt, tb
- descargas?
- temp, rpm
- Tema Color, hay dos opciones de como usar el color
  - que vaya de la mano con la función de porcentaje de semaforo (blanco a amarillo a rojo?)
  - que salte segun las alertas
- Alertas: capaz mostrar un (!) de un color segun la gravedad y cuando le pases la mano te diga

Logica de como mandar la info:

- endpoint da, polling lento y boton de refresh
- Devolver solo los molinos que estuvieron activos en las últimas 12 hs
- Una columna por id

Estetica del bicho mmm:

## 26/06

CIERRO BOLICHE:
Bloque de semaforos andando.

- Ver bien el diseño/colores/etc.
- Ver bien el comportamiento si no seleccionamos nada
- Ver de achicar la caja esa (dificil)

Cosas pendientes:

- dashboard (home)
- Ponerle logito de carga a todo

Cosas que voy haciendo (o pretendo tener listo para hoy):

- Pase las paperbox a la grilla -> tuve que cambiar la logica de si algo es visible o no
- Bloque de semaforos,

Bugs que observo:

- hay dos scrollbars, no se que onda

### Logica grupo semaforos

Yo quiero ver semaforos 6, 7 y 8. Sus estados actuales son

- 6 y 7 andan bien, mandan datos
- 8 esta caido chau chau

Los datos que me intersan de cada uno son:

- tt, tb para la logica del semaforo
- Temperatura y rpm para la manito
- Hora de arranque para la manito
- Capaz descargas

Si esta caido,

- mostrarlo gris y con la manito tenemos ultimo dato enviado

Por lo tanto los datos que deberian mandar son:

- tt, tb, temp, rpm, ultimo dato. de tabla medicion
- hora_arranque de tabla Control

## 23-05

Quilombo el tema de los colores y la barra y el scroll y eso.  
Por ahora concentrarme en lo importante!!!

Semaforo ahora toma bien el porcentaje. Preguntarle bien a denis el criterio de porcentaje.

Cosas para hacer:

- Hacer una componente que se encargue de las requests y pasarle los datos a cada componente, en vez de que cada componente haga su propia request.
  - Esto facilita el reutilizar los componentes, por ejemplo si es necesario hacer el grafico entre fechas
- Ver el tema de la cajita del semaforo (lo de esconderla si no nos interesa)
- Diseñar el GrupoSemaforos. Los requerimientos por ahora son
  - Mostrar el nombre (da)
  - Ver la funcion de porcentaje
  - Si la clickeas, vas a la data de ese molino
  - Si le pasas la mano, te tira data extra
  - Poder elegir que molinos queres ver
- Pasar las paperbox a la grilla

Cosas qeu hice a ultimo momento:

- Cambiar el home por el logo del lab
- Ponerle color celestito cielo de fondo
- Arreglar el home page (cosas de div y box no se)

## 22-05 cosas discutidas con denis

- Barra mas chica, poner un home y logos
- La caja de semaforos deberia ser plegable para que el grafico ocupe 100% del espacio horizontal
- El fondo del grafico podria cambiar de color
- El semaforo deberia mostrar: nombre, temp, rpm

COSAS PENDIENTES:

- Cambiar el loading del grafico (y de todos los componentes jaja)
- Ver de hacer un fondo bonito y un theming
  - por ahora lo que se me ocurre es una gradiente de celeste
  - o capaz eso de la tormenta !!!!
  - capaz celestito si ta todo bien y se va haciendo mas gris
- Lo de que la caja sea plegable, duraso eso
- Iconos de famaf y lab
  - En modo desktop lo dejamos arriba
  - En modo mobile los mandamos al fondo

REVISAR BIEN EL REALTIMECHART NO MANDAR MOCO AAAAAAAAAAAAA
VER EL TEMA DE SCROLLEAR OCN LA BARRA DE ARRIBA

## 22/05 desde el server :o

Arregle el probelma que habia en el docker-compose ocn el frontend. El drama era que para las cosas de frontend estaba escribiendo `,,,,.backend.,,,,` en vez de frontend. salamin.

Ademas cree nuevo dominio para el front pero hay que cruzarlo con el back. (ahora el front es api-... pero deberia ser al reves!!!)

En el frontend estoy arreglando un bug con el tema de ultima fecha.  
En detalle lo que sucedia era  
Si me llegaban datos vacios -> ultimaFecha=0 -> pedia literal todos los datos (capeado al MAX_SLICE)

De paso reordeno un poco el makefile

## 21/05 frontedn y tanto de backend

- Ya hice los endpoints que devuelven los max y mins de los intervalos. Devuelven tanto tb y tt pero solo se muestra tb.
- Similarmente, hice endpoint para ultimos n datos que se usa para temp vs rpm
- Hice un mini control que solo marca la hora de arranque.

Cosas pendientes:

- Semaforos, toda su logica que incluye

  - Diseñar los semaforos (css seguramente o capaz la puedo flashear con shaders)
  - Charlar con denis la logica de los niveles
  - el diseño de varios semaforos y poder seleccionarlso

- Dashboard
  - Diseñar la "caja"/"selector"/"algo" que es clickeable y muestra datos
  - Diseñar el dashboard este

## 20/05 frontend fin de la jornada?

Configure todo el RealTime.jsx para andar con bien con celulares. Capaz el detalle tenga que verlo bien  
Ya estan todas las cajitas donde va a redicir cada dato

## 20/05 frontend

Que toy haciendo:

- Comentando bien el codigo de graficos
- Corrigiendo el tema de las escalas (no me habia dado cuenta que todo estaba en la misma escala)

Que hacer:

- Hacer los sliders de escala y agregarlos a un componente de configuracion de grafico junto a los botones
- Mejorar los returns de Loading.. y No hay datos

### BACKEND

habia un error sin chequear que cuanto tenes un mensaje defectuoso
quie es incompleto (por ejemplo `"8"`), este hacia que explote el error handler  
Despues verlo bien

## 19/05 frontend

QUe hice hoy:

- Cambio de libreria a Echarts para los graficos.
- Botones de cambio de rango

Que queda pendiente:

- Sliders de escala
- Max y mins
- Alertas

### Tema cambio de rango

La idea mas simple pero menos eficiente es agregar un par de botones que los tocas y simplemente hacen de vuelta la request con esas horas.  
Esto volveria a cargar el componente pero otro limite de horas. Lo paso como un prop y dejamos los botones afuera del componente grafico.

## 15/05

Cosas para hacer hoy

- Marcado de clash de id
- Ver si es correcto no mandar el mensaje si se detecta una mala medicion
  - Considerar si mide mal un campo -> no subo
  - si mide mal temp o rpm -> subo con alerta
- Ver errores de servidor

### Posible nueva logica para mensajes defecutosos (< 115)

Si llega un mensaje cuyo size < 115 se dan los siguientes casos

- Es un mensaje ruido (por ejemplo cuando usas mal el telnet)
- Hay un campo que no fue bien medido
- El mensaje esta achurado

1. Llega el mensaje de menos de 115
2. Intentamos dividir el mensaje
3. Si se divide mal: determinamos que es ruido

- Lo mas probable que este caso no se de con un molino, sino con un error anonimo
- Marcamos error de ruido en ese id o anon

4. Si se divide bien pero len(data) != 10: el mensaje esta achurado o es ruido con una |

- Suponemos que esta achurado, si falla en cualquiera de las siguientes etapas determinamos que es ruido
- Intentamos recorrer el mensaje viendo hasta que dato se mandó
- Marcamos error de dividir? VER LA NATURALEZA DE ESTE ERROR
- Capaz esperar hasta el proximo mensaje para completar?

5. Si se divide bien: el mensaje tiene una medición defectuosa

- OJO: medicion defectuosa en este caso solo cubre cuando manda datos con menor precision
- Determinamos cual es el dato que se mandó mal
  - Si es un dato importante con error (tt, tb) no subimos
  - Si es un dato no importante con error (temp, rpm) si subimos
- En ambos casos marcamos los campos con fallas

### Logica para mensajes len = 115 pero no correcots

Casos:

- Llega ruido
- Llega un mensaje que (de alguna manera) le faltan campos
  Esto la verdad que lo tengo que ver pasar. Un posible caso es que un dato sea mas grande de lo esperado,
  por decir de alguna manera que se mida en un orden de magnitud mas grande.  
  Por lo que noto, el cliente maneja espacios extra para que siempre qeude de 115 caracteres.

- Llega un mensaje normal pero un dato tiene una mala medicion para un cierto criterio (CASO NORMAL)  
  Este caso capaz conviene ignorarlo y dejar el analisis de mala medicion para el frontend (o usuario final)

1. Llega ruido sin un |

- Error al dividir -> tiramos el mensaje, marcamos ruido

2. Llega un mensaje que que len(msg) != 10

- Detectamos los campos, si hay un error entonces es ruido -> tiramos, marcamos ruido
- Si se detectan campos, marcamos (VER BIEN LA NATURALEZA DE ESTE ERROR)

3. Llega un mensaje normal,

- Cuando llega un mensaje normal, capaz hay que agregar un intermediario para verificar si tiene datos que se esten midiendo mal

## 14/05

Cosas hechas hoy:

- Agregado columna de timeout
  - Se marca si hay desconexión por timeout
- Marcado horario de arranque y desmarcado cuando se deconecta
- Se maca si hay un error de tiempo tormenta o de tiempo bueno
  - queda por ver los criterios de los otros canales
- Hacer endpoints de control

Cosas para hacer:

- Ordenar el codigo
  - Sacar funciones que no hacen nada
  - Reordenar socket_handler.py
  - Ver de declarar el logger en otra funcion asi es importado por modulo
- Ver los criterios de los otros canales
- hacer los errores de servidor (errores anonimos)

Si el molino esta desconectado entonces tenes hora_arranque = null
y para saber cuando se desconectó te fijas en la "view" de último mensaje

## 13/05 aun mas tarde

AGREGAR COLUMNA DE TIMEOUT

## 13/05 mas tarde

### Idea final tabla

NO SE. Capaz conviene hacer un error por dato.  
Preguntar que datos tienen relevancia en tener malas mediciones.

Una tabla de ejemplo sería

| id  | hora_arranque       | error_id_clash      | error_tiempo_bueno  | ... | error_temperatura   | ... |
| --- | ------------------- | ------------------- | ------------------- | --- | ------------------- | --- |
| 1   | 2025-05-13T10:00:00 | null                | 2025-05-13T13:45:00 | ... | null                | ... |
| 2   | null                | 2025-05-13T12:30:22 | null                | ... | 2025-04-11T09:00:00 | ... |
| 3   | null                | 2025-04-11T10:00:00 | null                | ... | null                | ... |

La manera de interpretar la tabla es (suponiendo que hoy es 2025-05-13T14:00:00):  
Para el molino id=1

- Esta prendido andando hace 4 hs
- Nunca tuvo error de id_clash
- Hace 15 minutos tuvo un error de medicion tiempo_bueno, por lo que es relevante

Para el molino id=2

- Esta apagado (mejor dicho, esta desconectado)
- Tuvo un error de clash de id hoy
- Tuvo un error de medicion temperatura hace un mes, por lo que no es relevante

Para el molino id=3

- está apagado
- tuvo un error de id_clash hace unos meses, no es relevante
- No tuvo errores de malas mediciones

### Criterio para malas mediciones

- tiempo_tormenta: de la forma `0.0` (distinto de `0.00`)
- tiempo_bueno: de la forma `0.0` (distinto de `0.00`)
- temp_interna: `0.0` (cualquiero tipo de `0`)
- canal_descarga
- rpm: cualquier tipo de `0`
- status_sd: consultar
- voltaje_bateria: consultar

## 13/05

La tabla va tener la forma de  
id | uptime | error0 | error1 | ...  
Donde errorN es cada tipo de error por asi decirlo  
Los errores capaz seran marcados por la hora en la que ocurrieron y luego desde el front deducimos que onda.

Ideas para la tabla de control:

- Si tengo un mensaje defectuoso entonces tengo que ver que midio mal
  - Es decir, si un dato me llega con un 0.0 entonces es sospecha de mala medicion
  - Luego se deberia marcar la mala medicion y de que tipo de dato
  - Esto se puede hacer si el error handler en el caso de defectuoso divide el mensaje
-
-

### hora_arranque

hora_arranque marcaria la hora de arranque (da) asi con esto podemos saber:

- si el molino esta prendido (hora_arranque = null si no)
- uptime (hora_actual - hora_arranque)

### hora_ultimo_dato? (posible view con la tabla principal)

Marcaria la hora del ultimo dato recibido con el fin de deducir si esta caido o no.  
Desde el frontend podemos deducir segun:

- Si hora_arranque == null entonces podemos ver hace cuanto se cayo
- Con esto definimos un criterio de pasar a mostrarlo como "caido" a "no mostrarlo"
  - por ejemplo si su ultimo dato fue hace al menos 24hs entonces esta "caido", sino no lo mostramos

### error_id_clash

el id clash se marcaria como, por ejemplo si hay un clash con la id 2 entonces la tabla queda como
2 | ... | 2025-05-13T10:33:03 | ...

### error_mala_medicion

Para mantener este error puedo hacer un json de la forma

```{
  "tiempo_bueno": FECHA_DE_ERROR
  "tiempo_tormenta": FECHA_DE_ERROR
  ...
}
```

Inicializamos en null claramente.

### Resto de errores

El resto de errores capaz no tienen la misma relevancia, pero a cada uno le agregas una columna y marcas la hora.

## 12/05

Capaz hoy empiezo con la tabla de control del back.

Hice un sistema de control para como se reciben los mensajes. El siguiente diagrama ayuda a entender

https://excalidraw.com/#json=-1KRqGxYoV-3DpBmZCoyw,lSW1pgcYIklm9PURNi6HDA

Quedaría diseñar la tabla de control y usarla.

## 25/04

Cambios en como se actualizan los datos

- el problema de antes era que dos cosas podian meter mano sobre los datos a la vez
- ahora esta restringido a solo una
  el flujo es algo de la forma  
  polling -> (changeTimeRange -> actualizar datos -> redraw)  
  y si tocas el boton, POR AHORA no hace nada si estas en un polling  
  Eso lo desactivé porque sino "rebotaba" el gráfico porque actualizaba incluso cuando isPolling pasaba de true a false.
  Para arreglarlo debería verficiar si el

Hay un problema y es que cuando se hace el polling, el grafico se pone con los datos iniciales.  
No se porque sucedé esto pero sucede

## 23/04

Refactor listo  
Ahora los botones de arriba cambiar el rango mostrado asi el navigator es mas fácil de usar
Cosas que quedan pendientes

- Ver tema de escalas
- Comportamientos borde en los botones
- Cambio del layout de la página principal
- ver tema de performance
- Ver el tema de feedback a usuario al usar los botones

## 21/04

Pauso del demonio del bufr para seguir con esto.

Idealmente para los siguiente días tener listo:

- gráfico básico (opcional con display de datos max-min abajo y jugar escalas)
- gráfico de fechas viejas
  - ver temp y rpm
  - ver con o sin ajuste

COSAS A HACER ANDAR (en prioridad):

- escalas y ticks
- borrar los datos viejos (capaz un slice bruto anda)

Bueno me colgué haciendo otras cosas.

- puse limite con slice para los datos
- chequeo para no hacer polling cuando ya estas fetcheando
- botones de 6 y 3 hs
- zoom con ruedita y panning con mouse
- mucho quilombo con el scrollbar y navigator

## 15/04

```
npm run dev -- --port 3000  --host
```

Pude hacer andar bien el formatter, era un problema de usar el de highcharts y no el de js normal.

Ver el tema de los limites, son raros.

Voy a pasar al tema del polling pero queda pendiente el tema de los ticks.

El polling anda pero rompe la barra y todo lo relacionado con el zoom

## 14/04

Refactorizar, cambio de librería por cuestiones de performance  
https://www.highcharts.com/blog/tutorials/highcharts-wrapper-for-react-101/  
Na esto es otra cosa

Si usamos el chart de stock anda todo raro y la verdad que no me convence.  
Por ahora queda con el zoom de selección con el mouse. Ver si implementar scrollbar abajo

Tambien algo del stockchart hace que no anden bien los limites x e y. (o creo que era lo del stric mode de react)

### quilombo en detalle

Por alguna razon suceden estas cosas

- Los botones de selección de rango andan solo si le agregas un evento que no hace nada
- El polling y el movimiento del grafico anda solo con el navigator
  - si pones solo la scrollbar, no solo que no anda sino que la scrollbar tiende a suicidadarse

## 10/04 a la tarde

Los gráficos de 12 horas son bastante pesaditos para la página  
LOS TICKS SON LO PESADO

ESCRITURA PARA SEGUIRME
Pido los datos  
`fullData := initialData`  
pero yo al gráfico le quiero pasar un slice de esa data

EL CODIGO ES UN DESASTRE, LO SIGO MAÑANA

## 10/04

Ahí subí el nuevo endpoint pero no anda tal cual por la hora de la pc del servidor.....

Anda pero re-renderiza el gráfico y eso chupa mucha performance y mueve el brush

El problema: hacer el polling desde `RealTime.jsx` y pasarle la nueva `data` fuerza al gráfico a re-renderizarse, lo cual

1. Es costoso en performance
2. Queda feo

- Mueve los brushes
- La ventana se agranda (eso es otra cosa en realidad xd)

La solución que propongo es:

- El padre pide los datos iniciales (12hs o 1 hs no se)
- El gráfico toma esos datos
- El gráfico hace polling y va concatenando los datos
  - Guardar la posición inicial del brush
  - si la posición final del brush === último dato, entonces "re-render"
- La tasa de polling se maneja según el nivel de zoom

El drama que trae esto es que haría redundante algunas consultas de otros componentes capaz

Pude resolver el re quilombo, vuelvo del gym y lo completo bien acá

Ahora si,

### Cada componente hace su request

En vez de que la página haga la request y se la pase a los componentes, cada componente hace la request que necesite.

- Por ahora ninguna request es usada por dos componentes distintos.

### Como funciona el quilombo de cambios recientes

- El gráfico hace la request inicial
- De ahí setea los valores del brush (usando una ref) para que ocupen máximo espacio
  Luego en el polling
- El polling pide los datos desde la fecha del último recibido
  - como la pc del server tiene mal la hora, tarda un minuto....
- En cada polling se chequea si el brush esta en la punta derecha para mantenerlo ahí

### Cosas a quizas cambiar

- Pedir 12 hs
- Luego según lo que ponga el usuario se muestran 12hs, 1hs o 10mins

- Capaz desactivar animación

## 21/03

Cambio la db para agregar columnas de dato ajustado  
Para agregar esto necesito hacer una consulta a mano para agregar columnas,
ademas de agregarlas en `db/models.py`

Acceder al docker del mysql

```
sudo docker exec -it my-mysql bash -l
mysql -uroot -p
```

Modificar tabla
`ALTER TABLE Medicion ADD tiempo_tormenta_ajustado FLOAT DEFAULT NULL;`  
`UPDATE Medicion SET tiempo_tormenta_ajustado = tiempo_tormenta;`

`ALTER TABLE Medicion ADD tiempo_bueno_ajustado FLOAT DEFAULT NULL;`  
`UPDATE Medicion SET tiempo_bueno_ajustado = tiempo_bueno;`

Modificar `models.py` y `uploadMedicion()`

Modificar `socket_handler.py`

Se modificó `gen_graficos.py` para el titulo y para como se genera el grafico

Se modificó `routes/graficos.py` para permitir ajuste en ultima hora y se modificó `index.html` para permitir el cambio del endpoit

Tuve que dar vuelta los datos  
`UPDATE Medicion  SET tiempo_bueno_ajustado = tiempo_bueno_ajustado * -1;`

se modificó el rango del offset para evitar un salto raro

## 25/03

Refactorización ligera en el front  
Capaz agrego tabla de datos en la pagina de fechas

## 26/03

Ayer comencé con el parseador de offsets, hoy le agregué el test grafico y la capacidad de elegir que archivo usar del directorio actual.  
Documentacion en el overleaf

TRAEFIK

## 27/03

Inicio de pruebas con Traefik desde casa

- Docker compose
- Configurar archivo /etc/hosts
- Cambiar dockerfile.back para que los puertos coincidan (8000)

El archivo /etc/hosts se ve asi

```
127.0.0.1 backend.localhost
127.0.0.1 socket.localhost
```

Creería que habría que cambiar por la ip publica

PENDIENTE: hacer makes para los comandos de docker-compose  
`sudo docker-compose up --build -d`

## 28/03

Mandé mail a los de sistemas pidiendo que habiliten los puertos 80, 443 y 45000

Por alguna razón no anda el Traefik en mi máquina local y no se porqué....

Escribí un instructivo básico creo para explicación básica

Añadi --tail=1000 para los comandos de ver logs para que quede mas lindo todo

## 31/03

Configuré la DNS en ClouDNS. Tengo que hablar bien el tema de los nombres a usar  
En el docker-compose.yml agregué el dominio ese.  
Según chatgpt esto funcionaría así:

- `dominio-pag.com` redirige a `200.16.17.18`
- Traefik se da cuenta y redirige a donde este la pag (puerto 8000)
- Si yo quiero agregar otro dominio simplemente lo creo `hola.com` y lo agrego al compose

El drama que todo esto no lo puedo probar hasta que no habiliten los puertos >:c

## 1/04

Docker-compose configurado para que cuando tengamos el dominio  
Por ahora dejo andando el docker normal pero lo siguiente fue probado:

- Pagina es accesible por `backend.localhost` en la máquina local
- los sockets son accesibles tanto por ip (como viene andando )como por `socket.localhost`  
  Ademas:
- tuve que renegar con el volumen de la db
- `backend` y `socket` esperan `my-mysql` para poder arrancar

Ademas llené de comandos al makefile

CAMBIOS NOTABLES PARA VERSION ANTERIOR:  
al backend se entra por `localhost:8000` (antes era por 8080)

### cambios menores

En `graficos_horas.html` actualicé el código para use su misma direccion como api

## 3/04

Cambios para poder permitir usar https.
El certificado deberia poder emitirse una vez que nos habiliten el puerto 443.  
Por alguna razon cloudns todavia no "resolvió" el dominio pero duckdns si. `sensores-lrsr.duckdns.org`

Tirar este comando en maquina server

```
touch acme.json
chmod 600 acme.json
```

En red local anda bien con el duckdns pero tira que la pag no es segura.  
Por el momento voy a dejar andando el server como antes (con make all)  
Una vez se termine la burocracia del networking vemos...

## 04/04

Ayer nos habilitaron los puertos 80 y 443  
Hoy me pongo con el lets encrypt

Tocando un par de lineas en el docker-compose quedó listo el traefik con lets encrypt

Ahora el sistema deberia andar desde el docker-compose  
Voy a probar un reinicio y luego modifico los comandos

deberia reorganizar así las carpetas

```
mi-servidor/
│
├── traefik/
│   ├── docker-compose.traefik.yml
│   ├── acme/                    # Certificados (volumen de Let's Encrypt)
│   └── traefik.yml              # (opcional) config estática si no usás solo flags
│
├── backend/
│   ├── app/                     # Código fuente del backend
│   ├── Dockerfile
│   └── .env                     # Variables de entorno
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── Dockerfile
│   └── .env
│
├── db/
│   └── init.sql                 # Scripts de inicialización de la base (si tenés)
│
├── docker-compose.app.yml       # Backend, frontend, DB, etc.
├── .env                         # Variables compartidas del proyecto
├── README.md
└── scripts/
    └── deploy.sh                # Script para levantar todo junto
```

Rengué con el tema de la carpeta de logs  
A docker-compose no le gusta el ~ ni el home, pero si el path relativo, asi que por ahora estan
en la misma carpeta

Comenté los comandos viejos por los nuevos

## COSAS FRONT

PUSHEO SOLO EL "MAIN" PARA QUE ME QUEDE PARA EL LUNES
Mientras espero que me habiliten el puerto 443, me pongo a ver el front

Para iniciar la carpeta tiré

```
npm create vite@latest my-app -- --template react
cd my-app
npm install
```

Y luego para correr

```
npm run dev
```

Idealmente esto se va a un docker con traefik

### Libreriras

```
npm install recharts
```

## 7/04

Lista de dudas sobre el front:

- Debería seguir mostrando ambos gráficos (1 hs y 12 hs)?
  - Una posibilidad es jugar con un solo gráfico y tener botones que seteen 1hs y 12hs
  - https://recharts.org/en-US/examples/HighlightAndZoomLineChart pedir opinion de esa implementacion
- Los "semaforos" donde mostrarlos
- Como van a ser los colores de la pag
- Pasar el mouse que muestre los datos o no

```
/src
│
├── /pages
│   ├── SensorSelector.jsx         # Página para elegir el sensor
│   ├── SensorDashboard.jsx        # Página para ver los gráficos del sensor elegido
│   └── OldData.jsx                # Página para ver datos históricos
│
├── /components
│   ├── SensorCard.jsx             # Tarjeta o botón de sensor (usado en SensorSelector)
│   ├── SensorChart.jsx            # Componente para mostrar gráficos
│   └── Layout.jsx                 # Cabecera/nav común entre páginas
│
├── /hooks                         # (Opcional) Hooks personalizados, ej: useSensorData
│
├── /services                      # API calls, sockets, etc
│   └── api.js
│
├── /routes
│   └── AppRouter.jsx              # Donde definís las rutas de la app
│
├── App.jsx                        # Layout principal que usa el router
└── main.jsx                       # Entrada de la app (donde montás React)


index.html: The entry point of your application. Vite injects your scripts into this file.

src/main.jsx: The main JavaScript file where your React application starts. It typically renders the root component (App.jsx) into the DOM.

src/App.jsx: The main React component of your application. You can start building your UI here.

vite.config.js: Vite's configuration file where you can customize your build process, add plugins, and more.

```

Instalé axios para la request

Estuve con el gráfico básico. Intenté jugar con el brush pero a poco efecto. Me voy dejando pendiente los sliders de eje y.

## 08/04

Ideas charladas con Dennis

### Dahsboard

Para la pagina principal realizar un dashboard con cuadraditos de cada Molino y con los últimos datos, marcando si estan activos o inactivos

Al hacer click te vas al gráfico de tiempo real  
Eliminar la barra del costado

### Real Time

Para los gráficos a tiempo real se usaría un layout del estilo  
Por ahora la grilla (modo compu) es así  
70% GRAFICO | 30% SEMAFORO  
33% ... lo otro (a definir)  
Esto se adaptaría a pantallas del celu para tener una cosa encima de la otra

#### Gráfico

Para el gráfico, poder togglear en la leyenda el dato a ver

Para el tema de las escalas no sabemos bien que hacer, la idea mas probable es usar unos botones + - a los costados para hacer zoom a cada escala

#### Semáforos

Los semáforos deberías poder elegir que molinos queres ver, al hacer click en uno de los molinos te vas al gráfico de ese

Que dato muestra el semáforo? no se

#### Temperatura y demases

Para la temperatura/rpm por ahora incluir como un relojito de coso actual no se  
Capaz un botón para ver el gráfico

Para uno de los bichos de datos random habría que hacer un layout de botones que tenga

- Invertir signo
- Cambiar entre ajustado y sin ajuste

Y mostrar datos como

- maximos y minimos (minutos horas dia)
- Alertas

## 09/04

### Panel de control

Cree el componente ControlPanel con el fin de tener switches/botones/sliders para jugar con el gráfico  
Por ahora el único boton funcional es "Ajustar". Realizando los cambios necesarios en el componente del gráfico ya está funcional  
Otros botones a agregar

- Invertir signo
- Jugar con las escalas
- Posiblemente descargas
- Cambiar a gráfico de temperatura/rpm (Capaz)

<!-- Voy a probar dejando el panel de control donde irían l -->

Ver el tema de la performance con los switches

### Ticks

Dejo en pausa el tema de los ticks y las fechas. El tema es mas complicado de lo que creo

### Ideas de manejo de zoom

En el panel de control agregar botones de

- 12 hs
- 1 hs
- 10 mins

Según la opción que selecciones se determinan las escalas y el tamaño del brush

Supongamos

- pico 1hs = 1000 tb
- pico 10mins = 400 tb
  Luego la diferencia de ver el gráfico de 1hs reducido a 10 mins y el de 10 mins "al máximo" es la escala. Ademas que es mas fácil navegar el brush.

### Polling

Priorizo esto pues si no funciona tamos chau.  
La filosofía es pedir últimas N horas. Luego cada `t` tiempo pedir últimas `t` horas.  
Por ejemplo, fijamos el polling rate en 5 secs.  
Abro la pag, pedimos una hora de datos y obtenemos un último dato que marca, por ejemplo, las 13:00:00.  
Luego de 5 secs, vemos la fecha actual (en teoría debería ser 13:00:05), vemos la diferencia entre el último dato (que debería ser 13:00:05 - 13:00:00 = 5 secs) y pedimos lastHours(5 secs)  
A esos datos los concatenamos a nuestro dato actual

En el back hice un nuevo endpoint que dada una hora_inicio te devuelve los datos desde esa hora
hasta la hora del servidor.  
Por lo tanto el front podría tomar la fecha del último dato y pedir desde esa fecha

PREGUNTAR: existe la posibilidad de que se midan dos datos en un mismo segundo?

##

Quería consultar cual de las opciones era la mas recomendada para nuestro sistema.
Yo no se bien que opción nos convendría mas simplemente porque desconozco como funcionan y no sabemos mucho de networking.

Nuestro sistema consiste en sensores que mandan mediciones a un servidor a traves de sockets.  
Por ahora los sensores se encuentran en la misma red local de la facultad, pero no funcionarían si estuvieran en otra red. Por lo que uno de los requerimientos mas importantes es: ¿Que opción nos permite poder comunicar nuestros sensores usando sockets _desde cualquier red_ con el servidor?

Yendo a mayor detalle, los sensores se comunican por sockets a traves del puerto 45000. No se si cambiar el número de puerto sería algo necesario. Reitero que no se mucho de networking.

Otro requerimiento sería que nos permita mostrar una página con los datos. El diseño y manejo de la página puede recaer en nosotros sin drama.

Resumiendo, buscamos la mejor opción que nos permita:

- Poder comunicar nuestros sensores usando sockets _desde cualquier red_ con el servidor
- Poder diseñar una página para mostrar los datos que recolectamos

### En que consiste este trabajo

El software consiste en un servidor que recibe datos de sensores. Estos datos hay que guardarlos y usarlos para análisis, gráficos, etc.

El proyecto consiste en dos partes: cliente (sensores) y servidor. Yo, en particular, tengo que trabajar con la parte de servidor.  
El servidor se puede dividir en

- Recepción de datos de sensores usando sockets
- Backend para requests de datos (Python FastAPI)
- Frontend para visualización de datos e iteracción con el usuario (Javascript React)

En todas estas partes se busca desarrollar software de calidad, haciendo que sea robusto, confiable, matenible, etc.
