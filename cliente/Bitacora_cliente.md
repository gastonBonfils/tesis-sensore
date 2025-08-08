# Bitacora exclusiva de cliente

## 08/08
Con el pseudo moco que me mandé se reinició el funcionamiento del watchdog creo. 
Le puse un trigger() en el loop del hilo entonces mientras mide sabemos que anda.   

## 06/08
Cuando se generan los mensajes a mandar se le agregan espacios en blanco al último dato para asegurar que siempre son 115 caracteres.  


## 05/08
Lo de varios archivos en la bbdd trae mas problemas que soluciones.  
Parece que cuelga mucho al escribir en el fat.  

Al parecer el problema es que falla en crear el archivo. 
Tarda mucho, es verdaderamente raro. Mi teoria es que se corrompió el archivo del día de hoy.

### EXPLICACION UN TANTO MAS PRECISA
Dejo el bicho prendido toda la noche, me despierto viendo que medía muy lento (viendo el led que se prendía cada 10secs). 
Veo la SD el archivo `fat/bddd_2025-08-05.txt` y tiene solo un dato que es el de las 00:00:00. 
Veo los tiempos de creacion:
- si uso el open(..., app) como que se "abre" en 10 secs pero no se escribe nada
- si uso el openFile del andy, falla directamente

La solución será volver a como estaba antes y que quede un super choclo de datos

### controlFormat cuelga 
la funcion que te da el porcentaje de lfs tarda mucho, haciendo que el mensjae de control no se pueda enviar. 


## 04/08
Limpieza de los archivos de sd.  

### Mas tarde
- Los archivos tipo bbdd se guardan por dia, de manera tal que todos los datos de un dia quedan en el mismo archivo.  


### Tema controles:  
Se maneja el estado de "estoy desconectado" cuando se desconecta (!!!). El propostio es mandar el mensaje de "control" para reconectarse. Los campos que se incluyen (ahora) son:
- id y id-hex 
- Fecha real de arranque 
- Fecha del fallo
- porcentaje FAT y LFS 
- Archivos pendientes

Una ventaja que presenta esto es que no cuelga en los *sendData* porque 

## 26/07
UN SABADO?????????????????????///  
Lo dejé toda la noche andando y desperté con la placa "clavada". Se había clavado porque se reinició y estaba sin ETH, por lo que no pudo reiniciar la hora. Viendo el último archivo fue tipo 6 am.  
Esto me llevo a ver si tenia suficiente espacio. Lo cual si, le sobraba bastante  

Pidiendo codigo de chatgpt puse un reporte de error cuando se reinicia y era el watchdog. Al parecer cuando subia el último dato como que colgaba bastante no se porqué. Con un par de kicks y trigger ya no anda mal.  

Veo que levanta entre 2 y 3 datos de la sd por medicion.

## 25/07
Super metodologia final:  
Creo un archivo nuevo cada 50~ datos guardados. Luego cuando recorro un archivo lo borrro!!!!!!.  

En el codigo se entiende mejor

## 24/07 
Metodología final con la creo que me quedo:
- Se satura la lista -> datos a la sd 
- Vuelve el net -> datos a la lista 
- Cada X datos levantados, guardas en otro archivo posAux (o sea la pos del ultimo dato que levantaste).
    - De esta manera si hay perdida de energía, podes recuperar por donde andabas 
- El archivo de datos buffer se borra solo cuando se llega al EOF i.e. no hay mas datos por mandar.


### Mas en detalle
1. Si la lista supera `MAX_SIZE_LISTA`, pasamos esos datos a la sd.  
2. Si recuperamos net y hay datos en SD, levantamos en `BATCH_MAX_SIZE` o hasta un cierto limite de la lista.  
    - Cada `X` levantadas, guardamos la `posAux` en un archivo. 
        - El proposito de esto es si hay una desconexion, sabemos por donde anduvimos mas o menos
    - Si llegamos a EOF, borramos el archivo 


#### Mas en detalle el detalle posAux
Cada `X` levantadas (a definir) guardamos la posAux. 
¿Porque no cada 1 levantada? El apagon puede ocurrir en cualquier momento, por lo que si levantamos un dato, avanzamos el posAux y hay apagon antes que lo mandemos, ese dato se pierde.   
Quedamos a riesgo de datos duplicados pero eso lo podemos manejar desde el server 

#### cosas a cambiar
- Que guardar datos agarre los de atras de la lista   

- Leer datos de la SD se hace mas lento mientras mas datos hay. Evaluar bajar el BATCH_MAX_SIZE. O capaz en vez de un while, un if

Queda pendiene:
- manejo de "estado" relacionados a la conexión


## 23/07
No pude avanzar nada, la verdad que esta jodido. 

- Truncate te deja con los primeros N bytes
    - recorrer archivo al reves -> dificil
    - cargar datos al principio -> practicamente imposible
- Buffer circular: podes guardar un buffer cicurlar en el archivo (un array de la forma [100000][120]) y guardar el indice de donde estas 
    - el drama es que para algo ya tengo la super bdd entonces se hace medio redudante al final del dia 
- Usar el archivo bdd 
    - logica muy dificil de diseñar

## 21/07
Habria que revisar la logica de la conexion a internet. Antes mandar estaba vinculado a medir, ahora no es necesario que asi.
Ademas, el lock del stack agarra al sendData, el cual es lento y hace que mida menos el bicho.  

Ahi cambie los chequeos para levantar el cliente tcp asi ignoran el ethernet desconectado y el bloque de mandar 
asegura que resp>=0 para mandar. De esta manera el send no lockea a las mediciones (en este caso en particular).

## 17/07

### Mensajes de control
Nueva posible logica:  
Tenemos dos estados: `conectado` y `desconectado`.  
El molino empieza `desconectado`. 
Si estoy desconectado:
    1. intento mandar el mensaje de control
        - si falla, goto 1
    2. si anda bien, mando mensaje de control y paso a conectado 

Notar que no intento mandar mensajes normales (cREO)

Si estoy conectado


## 15/07 mas tarde
daria (ESPERO DIOS ME OIGA) por finalizado la logica de guardar datos viejos a sd.  
La logica queda explicada como un super comentario.  
Lo que queda pendiente es:
- mejorar el open y close de los archivos, es medio cualquier cosa 
- logica de datos viejos sin SD

Cosas notables:
- el pasaje de SD a memoria es lento, pero por como estan los locks, no se pierden mediciones

PROBLEMA PSUEDO IMPORTANTE:
Si yo estoy levantando datos de la SD y pierdo energia, el cursor del archivo queda en cualquiera por lo que va a 
volver a arrancar desde el principio. Esto hace que se manden datos duplicados. Esto creo que puede ser medio catastrofico 
si se corta con muchos datos pendientes, ya que se borran solo cuando se saturan.  
Capaz deberia usar el procedimiento de extracción del Andy y que se ejecute a la par del hilo de medir para no mandar duplicados.   


### Datos viejos sin SD 
Cuando no tiene SD, tarda mucho en arrancar a medir. Esto puede ser un problema pero no es para tanto.  
Vamos a hacer un super test de 20 mins de datos viejos a ver como le va.  

Cuando la placa no tiene internet, mide mas lento (eso porque el sendData tarda mucho y esta con el lock y no podemos mover ese lock
por mas que querramos).   
Crasheo en 1140~ datos, cambio el hard limit a 1000 datos.  

Un problema que se presenta que se generar mas datos de los que se borran --> riesgo de explotar  
esto es porque tarda mucho en probar enganchar una conexión. 
Esto lo arreglo cambiando el if por un while. Una prueba simple demostró que andaba



## 15/07
Algo que me di cuenta ayer a la noche es que podes "guardar" datos viejos sin una SD. Como todo dato va a parar al stack, mientras no haya 
perdida de energía esos datos se conservan. Entra el posible problema de que junte demasiados datos y explote la ram. 
En mis pruebas a ojimetro, la placa aguantó 1600 datos antes de crashear. Esto lo redondeamos a 1500.   

Viendo bien, capaz deba cambiar el stack por una lista (https://cplusplus.com/reference/list/list/)
para poder manipular el primer y el ultimo elemento por igual. 

### CAMBIO DE STACK A lista 
Hice el cambio de stack a list. Los cambios son: https://cplusplus.com/reference/list/list/
- `top` -> `front`
- `pop` -> `pop_front`

### Cosas miscelaneas
- bufferFecha de 22 a 21




## 14/07
Tema hilos etc. Ahora estoy probando con la libreria de stack para guardar los datos.
Con al rededor de 1600 datos en el stack se crashea la placa por falta de memoria.  

Entonces el plan sería que cada X datos (seguramente 10) los mandamos a SD. Igual esto hay que estudiarlo bien porque da posibilidad
a perdida de datos en caso que se apague la placa sin mandarlos a SD. 

Versión final del código:
```cpp

#include "mbed.h"
#include <string>
#include <stack>


// VARIABLES O COSAS RELACIONADAS AL HILO
// tamano maximo del stack de datos. Cada vez que se llena, lo pasamos a sd
//  y lo "limpiamos"
const unsigned int MAX_STACK_SIZE = 10;
// Lock para el acceso y conteo del stack
Mutex stack_mutex;
std::stack<string> stackCompartido;


void medirThread() {
    const char* ejemplos[3] = {
        "55 | 002affffffffffff4e454832 |    100.11 |    100.11 | 11.1 |   1111.11 |    0 | 0 | 1.11",
        "55 | 002affffffffffff4e454832 |    222.22 |    222.22 | 22.2 |   2222.22 |    0 | 0 | 2.22",
        "55 | 002affffffffffff4e454832 |    333.33 |    333.33 | 33.3 |   3333.33 |    0 | 0 | 3.33",
    };

    int i = 0;

    while(true)
    {   //zona de escribir datos
        stack_mutex.lock();
        printf("Midiendo un dato...\n");
        stackCompartido.push(ejemplos[i]);
        ThisThread::sleep_for(100ms); //esto para simular tiempo nose
        printf("Dato medido - hay %d datos\n", stackCompartido.size());

        i = (i+1) % 3;

        stack_mutex.unlock();
        ThisThread::sleep_for(1000ms);
    }
   
}

// main() runs in its own thread in the OS
int main()
{
    printf("---INICIO---\n");
    Thread hiloSensor;
    hiloSensor.start(medirThread);
    char bufferDato[120] = "";

    int contador_error = 5;

    while (true) {

        stack_mutex.lock();
        if (!stackCompartido.empty()) {
            // printf("Hay %d datos\n", stackCompartido.size());
            printf("Por mandar un dato\n");
            // std::string datoTop  = stackCompartido.top();
            std::string linea = stackCompartido.top();

            // char bufferDato[256];  // asumís que ninguna línea supera 255 caracteres

            std::strncpy(bufferDato, linea.c_str(), sizeof(bufferDato));
            bufferDato[sizeof(bufferDato) - 1] = '\0'; // asegurás null-termination

            printf("dato: %s\n", bufferDato);
            if (contador_error % 10 < 5) {
                printf("Simulamos fallo en el ultimo dato\nNo se manda\n");
            }
            else {
                stackCompartido.pop();
            }
            // std::cout << "Dato top\n" << stackCompartido.top() ;
        }
        stack_mutex.unlock();

        contador_error--;
        if (contador_error < 0) {
            printf("Simulamos tarea pesada...\n");
            ThisThread::sleep_for(20s);
            printf("Fin tarea pesada\n");
            contador_error = 200;
        }

        ThisThread::sleep_for(100ms);
    }
}

```

Con un par de modificaciones el código anda bien. Es solo medio molesto cuando loopea al tener datos pero no conexión.  
Capaz se puede arreglar agregando un par de estados mas, pero por ahora todo bien.  

QUEDA PENDIENTE:
- usar la sd para no saturar el stackCompartido
- bajar el tiempo de timeout en los Sockets
- cambiar el doble print que se hace con datos malos

POSIBLE FLUJO DE LÓGICA PARA DATOS SD:
1. Asegurarse de crear los archivos cuando arranca la placa 
2. Cuando en el stack hay 50~ datos, esos 50 los pasamos al archivo 
3. En las recorridas del main, ve si hay lineas en el archivo y las manda (como sea)
    

## 10/07
El contador de datos pendientes no sirve como tal, la placa guarda los datos.  

Estudiar la posibilidad de usar "hilos". Idealmente tendríamos un hilo de "medir y mandar" que se ejecuta siempre cada 1 sec. 
El propósito de esto es que la placa no se cuelgue cuando hay que hacer cosas relacionadas a la SD.   

Adjunto un código de ChatGPT para inspirarme mas o menos 

```cpp 
#include "mbed.h"

Thread thread1;
Thread thread2;

void task1() {
    while (true) {
        printf("Task 1\n");
        ThisThread::sleep_for(500ms);
    }
}

void task2() {
    while (true) {
        printf("Task 2\n");
        ThisThread::sleep_for(1000ms);
    }
}

int main() {
    thread1.start(task1);
    thread2.start(task2);
    while (true) {
        ThisThread::sleep_for(2000ms);
    }
}
```


```
#include "ThisThread.h"
#include "mbed.h"

// Mutex para proteger acceso a recursos compartidos (como la SD)
Mutex sd_mutex;
int sharedVar = 100;

// LED solo para mostrar actividad (opcional)
DigitalOut led(LED1);

// Simulación de funciones
void medirThread() {
    while (true) {
        // --- Medición y envío ---
        sharedVar++;

        printf("[Thread] Midiendo... %d\n", sharedVar);

        ThisThread::sleep_for(100ms);

        // printf("[Thread] Enviado!\n");

        // --- Espera 1 segundo ---
        ThisThread::sleep_for(1s);
    }
}


int main() {
    // Crear el hilo que mide y manda cada 1 segundo
    Thread hiloSensor;
    hiloSensor.start(medirThread);

    int contadorError = 24; //cada 

    while (true) {
        contadorError--;
        if (contadorError <= 0) {
            printf("Simulando perdida de conexión...\n");
            ThisThread::sleep_for(10s);
            contadorError = 24;
        }

        if (sharedVar > 0) {
            printf("Consumir, quedan %d\n", sharedVar);
            ThisThread::sleep_for(100ms);
            sharedVar--;
        }

    }
}

```



## 08/07
Cuando hay MUCHOS datos pendientes (por ahora 300>) parece que el molino se clava borrando los datos viejos.  
El gran problema de esto es que el bichito deja de medir.  
No lo estaba viendo pero cuando tuvo qeu borrar con 265 datos pendientes, no llegó a desconectarse. Pero si llegó al limite de timeouts   

DESASTRE,
lo que hace el código de `deleteData` es que crea una copia de los datos que quedan por enviar y borra la vieja.  
Ejemplo visiual:  
Suponer:
- hay 15 datos pendientes
- se mandan 8
Archivo original:
```
1.
2.
3.
....
8. <- el cursor esta acá (creo)
9.
....
15.
```
Se copian de 9. a 15. y se borra el archivo original. Esto es O(n) PERO CON N DE LOS QUE QEUDAN POR MANDAR!!!!!  
Si tengo 350 datos (al rededor de 30 minutos), el cliente es desconectado por timeout de estar tanto tiempo copiando.  




## 07/07

Arranco formateando una sd de 8gb


ERROR con el SERVER: a veces la placa cuando la reinicias es mas rapida que el error de timeout del server. Por lo que tarda en reconectar  

### Ideas...
Pude guardar en un buffer la fecha de fallo, tambien podria guardar la fecha de arranque "verdadera", naturalmente se me ocurre:
- Al prender el cliente, guardar la fecha de arranque de medicion
- Cuando hay un error, guardar la fecha del fallo (y posiblemente la razon)
- Al reconectarse (o conectarse por primera vez) mandar la fecha "verdadera" de arranque y la fecha y razon del fallo

Ideas relacionadas a la SD:
- Existe la posibilidad de guardar datos previo a que se conecte a internet
    - Analizar bien en que caso serviria esto
        - no lo veo muy conveniente ya que la hora no estaría sincronizada
- Ver el tema de "guardar/leer" los datos "al reves" con el fin de mandar primero los mas recientes
    - La justificacion que nos importan mas los actuales
- Ver si el codigo tiene advertencias/medidas en caso que se llene la sd 
    - para usar sds mas chicas capaz no se, pero puede traer problemas 

Cosas a revisar/mejorar/corregir relacionadas a codigo:
- En el bucle de enviar datos viejos, ver bien el tema de una desconexión en una rafaga de reenvío
- Ver como se podrían mandar datos de control
- IMPORTANTE: la pagina web, el polling usa la fecha de "ultima medicion" no de ultima recibida, por lo que los datos viejos no se rellenan al menos que reinicies


## 04/07
omggg

Quise agregar el .git acá pero anda medio para la bosta el mbed, me enojé  

A veces no anda el eth pero eso es problema mio, tengo que reconectarlo de la pared  

### Problema NTP
Se queda colgadisimo en el ntp, no parece tener un timeout.  

SOLUCION: en teoria el codigo probaba varios servidores pero por alguna razon del horror de los ternarios lo que pasaba 
era que se quedaba colgado probando sobre el mismo server que le tiraba error  
Mejorando el codigo ya pasa ese quilombiti

## Cosas importantes que observo

### Sockets
El senddata devuelve (o sea lo escribe en `resp`) cuantos caracteres (o bytes, tengo que ver bien) se enviaron
y en caso de fallo envia numero negativo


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
