/**
*   @file main.cpp
*   @brief Punto de Entrada al firmware del Molino de Campo
*   @details El programa recoge datos del molino y lo envia por internet, en caso de no tener internet los guarda en una particion de littleFs para luego enviarlos 
*           y borrarlos de la particion una vez enviados, ademas de tener una particion fat32 para guardar cada dato recogido.
*           Cada dato es enviado con la fecha y hora en que se recogio, dicha fecha y hora se sincroniza apenas inicia el programa y se
*           resincroniza cada cierta cantidad de datos enviados. Despues hay otras carcteristicas pero esto es un pantallaso a modo general de lo que hace el programa
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14
*   @license 
*/

/**
*   @file 
*   @brief 
*   @details
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/

#include "Manejo_Archivos.h"
#include "Manejo_Datos_Sd.h"
#include "ThisThread.h"
#include "Timer.h"
#include "mbed.h"
#include "main.h"
#include "mbed_error.h"


//--Librerias para el metodo getUidString
#include <cstdio>
#include <sstream>
#include <iomanip>

//--Librerias de mbed para manejo de particiones--
#include "LittleFileSystem.h"
#include "MBRBlockDevice.h"
#include "FATFileSystem.h"

//--Librerias Propias--
#include "Mis_Librerias/mis_librerias.h"

using namespace std;

//**********Constantes**********
const float n_muestras = 3000.0; //! Nro de muestras a tomar en los adc

//**********Variables**********
//--Comunes--
float pw,           //! Para setear el pwm;  signal pulse width from 0 to 1 0% a 100%
      signo_aux=0,  //! Guardar el el valor  inAdc_1(el cual toma el valor del signo de la etapa 1) para ser comparador en el valor de paleta
      paleta=0;     //! Guardar el el valor  inAdc_5(el cual toma el valor del pulso de la etapa 1 en la) para ser comparador en el valor de signo

int   signo=-3;  //! Guardar y indica el cambio de fase de las señales, pero si la misma no ingresa al ciclo correspondiente muestra el valor de -3 que indicaria un error en el dato, por problema de software
Dato MiDato;     //! Estructura que contiene los datos a enviar por socket TCP

//--Motor--
bool ON_motor = true;       //! Arranque de motor
float NRPM=0;               //! Rpm del motor
float ef=0,e=0,es=1650;     //! Control realimentado de motor: ef: - e: - es:Velocidad de giro del motor en RPM
Ticker Tick_Contador;       //! Interrupciones para medir velocidad del motor
DigitalIn toggle(PTC2);     //! Configuracion del pin para leer velocidad del motor
InterruptIn Sensor(PTC2);   //! Interrupcion externa

//--Network--
//Cliente
EthernetInterface eth;
const char staticIp[] = "10.0.1.53";    //! Static IP del cliente(el molino viejo en este caso)
const char netMask[] = "255.255.255.0"; //! NetMask del cliente
// const char gateway[] = "10.0.1.1";      //! Gateway del cliente
//Servidor
TCPSocket socket;
//const char ipServer[] = "200.16.17.162"; //! Ip del Servidor
// const char ipServer[] = "200.16.17.18";  //! Ip de prueba de servidor respaldo
const char ipServer[] = "192.168.2.127"; //ip casa gaston
// const char ipServer[] = "172.18.1.30";      //ip pc laburo gaston
//const char ipServer[] = "172.18.5.28";  //! Ip de prueba de mi pc
const int portServer = 45000;            //! Puerto del Servidor, usar 58001 para molino viejo

//--ADC--
AnalogIn inAdc_1(A0);   //! A0   = Signo
AnalogIn inAdc_2(A1);   //! A2   = Campo standard
AnalogIn inAdc_3(A2);   //! A1   = Campo tiempo bueno
AnalogIn inAdc_4(A3);   //! A3   = Descarga
AnalogIn inAdc_5(A4);   //! A4   = Señal Paleta
AnalogIn inAdc_6(A5);   //! A5   = Temperatura interna del dispositivo
AnalogIn inAdc_7(PTC8); //! PTC8 = Referencia ad1 divisor resistivo para medicion de voltaje de bateria
AnalogIn inAdc_8(PTC1); //! PTC1 = Referencia ad2 divisor resistivo para medicion de voltaje de bateria
//AnalogIn inAdc_9(PTC9); //! PTC9 = Lectura de pote para ver variación de velocidad

//--PWM--
PwmOut out(PTC3);

//--Digitales--
// DigitalOut led(LED1);                   //! LED rojo
DigitalOut led_red(PTB22);
DigitalOut led_green(PTE26);
DigitalOut led_blue(PTB21);
DigitalOut pinDescarga(PTB23,0);        //! Pin para descargar el RC del canal de descarga, por defecto a 0 v
DigitalOut pinGenerador(PTB9,0);        //! Pin para generar una onda cuandrada que ayuda a medir el tiempo, por defecto a 0 v

//--Memoria SD--
BlockDevice *bd = BlockDevice::get_default_instance();
//Sistema de archivos
LittleFileSystem fs1("lfs");
FATFileSystem fs2("fat");

//--Wachdog--
Watchdog &watchdog = Watchdog::get_instance();      //! Obtengo instancia de watchdog
const uint32_t TIMEOUT_MS = 60000;                  //! Tiempo de maximo del watchdog
uint32_t watchdog_timeout;                          //! Variable donde guardo el tiempo actual del watchdog

//****Funciones Predeclaradas****
//*******************************
void trigger();
void detectarPulsoPaleta();
void tomarMuestras();
void acondicionamientoDatos();
void descargaRc();
void medicionBat();

//--Memoria SD(solo funciones especificas como por ejemplo un configuracion especifica de monturas de partciones)
void protocoloMonturaParticiones(FileSystem *,FileSystem *,BlockDevice *,BlockDevice *);
void protocoloDesmonturaParticiones(FileSystem *,FileSystem *,BlockDevice *,BlockDevice *);

//--Funciones Motor--
void Contar_Vueltas ();   
void Int_Contar(int *);

//--Funciones de tiempo--
void contMiliSeconds();

//--Funciones a borrar o poner en otros archivos--
void getUidString(Dato *); // Tendria que pasar esta funcion a una de las librerias y despues borrarla
InterruptIn irq(BUTTON1); //NO TENGO IDEA QUE HACE ESTO CREO QUE ERA EL EJEMPLO PARA EL WATCHDOG Y PUEDO BORRARLO




//esto es medio fiero
#include "stack"
#include "list"

//lock para el stack
Mutex listaCompartida_mutex;
//stack de datos https://cplusplus.com/reference/stack/stack/
// stack<string> stackCompartido;
list<string> listaCompartida;

/**
*   @brief Metodo que realiza las mediciones. La intención es que mida cada 
*          un segundo, estos datos se escribiran en un stack  y 
*          luego el main se encargaria de ir mandandolos
*
*/
void medirThread() {
    // inicializadores de strings algo asi
    string linea;
    char bufferFecha[21]={""}; //NOTA: Si hago un vector de 100 pos es como que se desborda y pisa otros datos

    const char *nameBBDD       = "fat/bbdd.txt";        // Ruta que va a contener el archivo que va a servir de base de datos local resgistrando todos los datos que se vayan recogiendo
    

    while (true) {
        /** MEDICIONES DE TIEMPO
        Hacer todo el bloque tarda alrededor de 1.5s
        por lo que no veo necesario poner un sleep al final
        Esto igual hay que verlo porque cuando hay una descarga, esto tarda mas
        */

        //bloque de "lo copié tal cual"
        //--Lectura y Escritura de los sensores/actuadores del dispositivo--
        memset(bufferFecha,0,sizeof(bufferFecha));
        linea.clear();
        MiDato.descarga=0;
        MiDato.fecha={0};
        MiDato.campoBueno=0;
        MiDato.campoStandard=0;
        MiDato.tempInterna=0;
        //----

        realimentacionMotor(&out,&ef,1650,0,&pw); //De esta forma en lo llevo a una velocidad sin depender de NRPM, no es necesariamente  lo mejor porque no estaria siendo una realimentacion como tal pero funciona
        out.write(1);   
        detectarPulsoPaleta();  

        // tomar muestras tarda al rededor de 850ms
        tomarMuestras();

                    
        //--Obtengo y asigno la fecha en la cual genere el dato--
        getDate(bufferFecha);
        MiDato.fecha=bufferFecha;

        //--Acondiciono y Formateo el Dato para enviar--
        acondicionamientoDatos();
        if(MiDato.descarga>=500.0) descargaRc();     // Lo pongo aca por el tema del escalado en la funcion acondicionamientoDatos
        MiDato.statusSd=statusSD(bd);
        dataFormat(&MiDato, &linea);
        char bufferDato[linea.size()];
        memset(bufferDato,0,sizeof(bufferDato));  // Limpieza del buffer previametne creado
        strncat(bufferDato, linea.c_str(), linea.size());

        //desde acondicionamiento hasta acá son como 650ms
        //comentando descarga rc se me van 300 ms (o sea 350ms final)
        //me da paja medir donde van esos 300ms 

        //Este bloque posta lo copié tal cual sin ver el detalle y anda 
        //No debería "no andar"

        //guardamos el dato en ls sd sin importar lo que pase
        if(MiDato.statusSd==0) saveDataMemorySd(nameBBDD,bufferDato,false);   // Base de datos de respaldo en la sd
        // esto tarda como 70 ms

        //fin de bloque "lo copié tal cual"

        // printf("Medimos el dato: %s\n", bufferDato);
        printf("-.-"); //esto es como para decir "medí un dato"

        // ponemos el dato en el stack
        listaCompartida_mutex.lock();
        listaCompartida.push_front(bufferDato);
        listaCompartida_mutex.unlock();

        // sleep_for esta en ms
        //lo voy a hacer dorm
        // ThisThread::sleep_for(500);
        //no lo duermo porque medir ya tarda >1s

    }
}
void mostrarCausaReinicio();

int main()
{

        // Recuperar el último error registrado

    
    led_red = 0;
    led_green = 0;
    led_blue = 0;
    
    //--Variables--
    int resp   = -4,                                    // Variable para almacenar la respuesta del socket en caso de conexion exitosa o erronea, ES IMPORTANTE QUE INICIALMENTE SEA IGUAL A -4   
        contReconnect  = -1,                                    // Contador para que el fragmento de codigo que intenta reconectar al servidor sepa en que nro de vuelta esta, IMPORTANTE QUE INICIALMENTE SEA MENOR A CERO
        contNTP  =  0,                                    // Contador para la sincronizacion del reloj y respaldo de bbdd cada cierto tiempo
        cont3  =  0,                                    // Contador para hacer una copia actualizada del archivo que contiene los datos no enviados por internet
        posAux =  0,                                   // Variable para registrar la ultima poscion del cursor del archivo "bufferOriginal" en el momento que se extrajo un dato de este para enviarlo por internet, mas concretamente en el else if que maneja el caso en el que vuele el internet y hay datos en la sd para enviar
        contSend = 0; // contador de envio de datos
    const int nroTcp  = 10,                             // Cada cuantas vueltas del bucle while se va a intentar conectar al servidor
              nroSinc = 5000,                            // Cuando el bucle while llegue a esta cantidad de vueltas el programa va a resincronizar el reloj la placa con un ntp y a guardar una copia de bbdd en otro archivo txt en la sd  2592000
              nroSend = 20;

    const char *bufferOriginal = "lfs/bufferDatos.txt", // Ruta donde donde esta el archivo que va a contener los datos que no enviaron porque se corto el internet y posteriormente se van a enviar cuando vuelva el internet
               *nameBBDD       = "fat/bbdd.txt";        // Ruta que va a contener el archivo que va a servir de base de datos local resgistrando todos los datos que se vayan recogiendo
    // fstream f1;                                         // Fichero para bufferOriginal
    MBRBlockDevice part1(bd,1),part2(bd,2);             // Particiones para montar sobre la Sd
    printf("--INICIO--\n");
    wait_us(1000000); //Tecnicamente podria ignorarlo pero lo dejo para ver para la proxima version
    printf("hola!! (despues del wait_us) \n");

    mbed_error_ctx last_error;
    if (mbed_get_last_error_info(&last_error)) {
        printf("=== ÚLTIMO CRASH REPORT ===\n");
        printf("Error: 0x%08X (Código: %d)\n", last_error.error_status, MBED_GET_ERROR_CODE(last_error.error_status));
        printf("Dirección: 0x%08X\n", last_error.error_address);
        printf("Thread ID: 0x%08X\n", last_error.thread_id);
        // Más detalles según sea necesario
    }

    mostrarCausaReinicio();


    getUidString(&MiDato);
    while(connectionEthernet(&eth, true)!=0);

    led_green=1;

    printf("Configurando hora inicial\n"); //BORRAR
    conexionNtp(&eth); //Configuro fecha y hora*/
    

    //--Inicio bloques de particiones y monto los filesystem--
    /*Nota: La memoria Sd(preferentemente de 16 Gb) ya debe estar preconfigurada con sus particiones, yo solamente monto esas particiones existentes
            Para hacer la preconfiguracion deje un programa llamado "particionar_correctamente.cpp" dentro de la 
            misma carpeta source, conectar la sd a la placa y flashear ese programa en la placa, correrlo y listo la sd ya esta configurada*/
    protocoloMonturaParticiones(&fs1, &fs2, &part1, &part2);
    printf("statusSD = %d\n", MiDato.statusSd);



    led_blue=1;

    // BORRAR O CAMBIAR, cosas falopa que agregué
    //contador de datos pendientes a mandar
    
    bool estoyConectado = true; //flag para detectar fallos
    char fechaFallo[21] = {""};
    char fechaArranque[21] = {""};
    getDate(fechaArranque);
    printf("Fecha de arranque= %s\n", fechaArranque);



    const int MAX_SIZE_LISTA = 50; //tamano maximo para la lista de datos
    const int BATCH_MAX_SIZE = 20; //cuantos datos levantamos de la sd

    const int SIZE_SIN_SD = 1000; //cuantos datos se levantan en 20 mins



    Tick_Contador.attach(&Contar_Vueltas,1.0);  //Interrupcion c/d 1 seg para medir la velocidad del motor
    if(MiDato.statusSd==0) {
        //if de inicializacion. El estimado no es realista
        //esto lo dejo para cuando quiero borrar los datos
        std::vector<std::string> lista = listarArchivos();
        // printf("\n---Archivos pendientes --- \n");
        // for (const auto& nombre : lista) {
        //     printf("- Archivo: %s\n", nombre.c_str());
        // }
        printf("Hay %d archivos pendientes\n", lista.size());
        printf("\n");

        // mostrarEspacioLibre();

        // deleteFile(bufferOriginal, true);
        // deleteFile("/lfs/posAux.txt", true);
        
        
        // estimateSdBuffer();
    }
    medicionBat();
    watchdog.start(TIMEOUT_MS); //Inicio watchdog(Deberia poner al prinpicio de todo, modificar luego)

    led_red=1;
    // HILO: iniciando hilo
    printf("iniciando hilo\n");
    Thread hiloSensor;
    hiloSensor.start(medirThread);
    
    printf("entrando al while(1) \n"); //BORRAR
    while(1){
        
        //--Variables para cada vuelta de bucle--
        string linea; //TODO: puede ser borrado

        //--Sincronizo la hora cada cierta cantidad de tiempo para eliminar el error de la hora del rtc y hago una copia de seguridad de la bbdd local de la sd--
        if(contNTP<nroSinc) contNTP++;
        else{
            contNTP=0;
            if(resp>=0) {
                printf("Reconfigurando hora\n");
                conexionNtp(&eth);
            };
        }


        //-Arranque suave del motor-
        while(ON_motor==true){
            printf("Entrando al while ON_motor\n");
            arrancarSuaveMotor(&out,&pw);   
            ON_motor=false;   
        }

        //--Inicio el cliente TCP--
        // este if se "prueba" cada nroTcp intentos (10)
        // connectionClient prueba 3 veces, sino mide de vuelta 10 veces y vuelve a probar
        if((resp<0 && resp!=NSAPI_ERROR_WOULD_BLOCK) && (contReconnect>(nroTcp-1) || contReconnect<0)){ //NSAPI_ERROR_WOULD_BLOCK: error en caso de que se desconecto el cable de internet 
        // if(resp<0 && (contReconnect>(nroTcp-1) || contReconnect<0)) { //
            printf("Reiniciando la conexión TCP algo así resp= %d \n", resp);
            resp=connectionClient(&socket,&eth,ipServer,portServer,true);
            contReconnect=0;
        }
        else if((resp<0 && resp!=NSAPI_ERROR_WOULD_BLOCK) && (contReconnect<nroTcp || contReconnect<0)) contReconnect++;    
        // else if(resp<0  && (contReconnect<nroTcp || contReconnect<0)) {
            // contReconnect++;
        // };    


        // // ------ INICIO bloque mensajes de error ----------
        // if (!estoyConectado) {
        //     //esta todo mal, vamos a probar mandar mensajes de control
        //     // std::string fechasUnidas = "c | " + std::string(fechaArranque) + " | " + fechaFallo;
        //     string lineaFinal;
        //     controlFormat(&MiDato, &lineaFinal, fechaArranque, fechaFallo);

        //     char bufferControl[lineaFinal.size()];
        //     memset(bufferControl,0,sizeof(bufferControl));  // Limpieza del buffer previametne creado
        //     strncat(bufferControl, lineaFinal.c_str(), lineaFinal.size());


        //     printf("Mensaje Control = %s \n", bufferControl);

        //     resp=sendData(&socket,bufferControl,lineaFinal.size());

        //     if (resp >= 0) {
        //         estoyConectado = true;
        //         printf("Mensaje de control enviado con éxito!! \n");
        //     }         
        // }


        // ------------- Comienzo bloque de envio de datos ----------------
        // primero si o si pido el lock. 
        //  la justificacion es que aca primero intenas mandar el dato en el top
        //  y luego despues le haces pop. Si justo fueras a medir entre eso
        //  estarias popeando un dato nuevo SIN mandarlo
        listaCompartida_mutex.lock();
        //chequeamos si hay datos para mandar

        if (!listaCompartida.empty()) { 
            // pedimos el dato del front y lo copiamos al buffer
            // aclaro que el dato del front es lo que medimos hace menos tiempo
            std::string ultimoLinea = listaCompartida.front();
            char bufferUltimoDato[ultimoLinea.size()+1]; //el +1 es porque sino se pone fea la string
            std::strncpy(bufferUltimoDato, ultimoLinea.c_str(), sizeof(bufferUltimoDato));

            //"enviamos" el dato. Las comillas son por si falla
            // resp = en caso de exito es el largo de la data (e,g, 115)
            //        en caso de fallo, es el codigo de error (Siempre negativo)
            resp=sendData(&socket,bufferUltimoDato,ultimoLinea.size());

            // printf("Se intentó enviar el dato %s -- %d\n", bufferUltimoDato,resp);

            if (resp >= 0) { //caso donde se enviaron los datos
                //como ta todo bien, popeamos el dato
                estoyConectado = true;
                listaCompartida.pop_front();
                printf("-/-"); //esa es mi marca de "enviado"
                contSend--;
                if (contSend < 0) {
                    //esta espera es por si manda muchos datos de golpe
                    wait_us(100000);
                    contSend = nroSend;
                    printf("Haciendo tiempo entre rafagas...\n");   
                }
            }

            if (resp < 0) { //caso qeu hubo un error en mandar el dato
                //como esta todo mal, no popeamos el dato, simplemento seguimos
                printf(" -- Error al mandar dato: %d -- %d datos pendientes en lista--\n", resp, listaCompartida.size());
                // printf("Hay %d datos pendientes\n", listaCompartida.size());
                // -3004 tira cuando el server lo rebota
                // -3005 en el segundo intento ?? es muy cualquiera esto
                //      es como cuando se reinicia fuerte, investigar bien
                //      creo que es cuando elsocket no llega a abrirse
                // -3001 cuando le desconecto el cable de red a la placa
                // -3001 cuando  yo desconecto mi pc
                // -3004 cuando apago el server
                // 
                if (estoyConectado){
                    //TODO: ver este tema
                    getDate(fechaFallo);
                    printf("Hora de error: %s \n", fechaFallo);
                    estoyConectado=false;
                }
            }
        }

        //hay riesgo de starvation si es que por alguna razon el sendData tarda una banda
        //pero creeria que existe un timeout (enfasis en CREERIA)
        listaCompartida_mutex.unlock();
        //------ FIN de bloque de mandar datos ------------

        // ------- INICIO de bloque de guardar datos en SD ---------
        //los locks estan adentro del while para que entre vueltas del while pueda medir
        // if (listaCompartida.size() > MAX_SIZE_LISTA && MiDato.statusSd == 0) {
        //     led_green = 0;
        //     printf("Pasando %d datos del stack a archivo...\n", listaCompartida.size());


        //     while(!listaCompartida.empty()) {
        //         listaCompartida_mutex.lock();
        //         std::string ultimoLinea = listaCompartida.front();

        //         int err = saveDataSdBuffer(ultimoLinea);
        //         if (err < 0) {
        //             printf("Error al guardar datos en sd %d", err);
        //             break;
        //         }
        //         listaCompartida.pop_front();
        //         listaCompartida_mutex.unlock();

        //     }
        //     // printf("El stack se qeudó con %d datos\n", listaCompartida.size());
        //     // printf("Datos estimados en sd %d ", )

        //     // haciendo tests a ojo, pasar 50 datos es rapido (<1s)
        //     estimateSdBuffer(); //ese estimado es medio falso
        //     led_green=1;
        // }
        if (listaCompartida.size() > MAX_SIZE_LISTA && MiDato.statusSd == 0) {
            led_green = 0;
            printf("Pasando %d datos del stack a archivo...\n", listaCompartida.size());

            // char* 
            char fechaBuffer[22] = {""}; // Tiene que tener espacio suficiente
            getDate(fechaBuffer);

            std::string fechaStr = std::string(fechaBuffer);

            // std::cout << "Fecha como string: " << fechaStr << std::endl;



            while(!listaCompartida.empty()) {
                trigger();
                listaCompartida_mutex.lock();
                std::string ultimoLinea = listaCompartida.front();

                int err = guardarDatoEnArchivo(ultimoLinea, fechaStr);
                if (err < 0) {
                    printf("Error al guardar datos en sd %d", err);
                    listaCompartida_mutex.unlock();
                    break;
                }
                listaCompartida.pop_front();
                listaCompartida_mutex.unlock();

            }
            // printf("El stack se qeudó con %d datos\n", listaCompartida.size());
            // printf("Datos estimados en sd %d ", )

            // haciendo tests a ojo, pasar 50 datos es rapido (<1s)
            // estimateSdBuffer(); //ese estimado es medio falso
            led_green=1;
            printf("Fin de guardado de datos\n");
            std::vector<std::string> lista = listarArchivos();
            // printf("Archivos: %d\n", lista.size());
            // for (const auto& nombre : lista) {
            //     printf("Archivo: %s\n", nombre.c_str());
            // }
        }

        
        // -------- FIN de bloque de guardar datos en SD ------------


        //--- inicio de bloque de levantar datos viejos ---

        /*      COMENTARIOS OBSOLETOS, DESPUES REVISAR
        Explicación del bloque de abajo:
        Primero chequeamos si
        - Hay internet (resp >= 0)
        - Hay sd ()
        - hay menos de 10 (podria ser menos igual) datos en la lista compartida
         El proposito del ultimo chequeo es para cuando levanta varios datos, nosotros
        queremos mandarlos antes de levantar mas. Si sacamos ese chequeo
        se va a estar levantando un dato en cada vuelta de esto.

        Abrimos el archivo (CREO QUE ESTO SE PUEDE BORRAR!!!)
        Ahora, hay un BATCH_MAX_SIZE fijado, al momento de escribir esto es 20,
        el cual nos dicta que tantos datos vamos a levantar por pasada.
        La otra flag del while es lo de ver que la lista no esta super llena,
        eso es como un chequeo medio por las dudas, no debería ocurrir pero 
        existe en el caso que mande moco codeando.

        Ahora si, dentro del while levantamos datos usando el procedimiento
        `extraerDatosPendientes`. Este procedimiento maneja el borrado del 
        archivo una vez es terminado. 
        El metodo para levantar datos viejos consiste en:
         Levanto hasta M datos viejos,
            si quedo vacío el archivo -> lo borro 100%
            si no queda vacio -> el puntero queda posicionado para la proxima pasada

        Notar que el lock se encuentra justo donde pusheamos el dato.
        Esto es para no bloquear el hilo que levanta medidas. Si el lock esta
        afuera del if y la sd esta lenta, se van a perder mediciones.
        No deberia ocurrir ningun caso borde tetrico si se da algo de race condition.
        Si justo listaCompartida.size()=39, entras al while y justo levantas un dato
        del hilo de medir no deberia ser el fin del mundo. Por eso el -10 ese.

        - Que hago si levanto datos viejos y pierdo net?
         Los datos viejos levantados como estan a la listaCompartida 
         eventualmente van a saturar y van a volver a ser copiados a la sd.
         Si, esto capaz hace un desorden pero a esta altura son datos muy viejos
         lo cual no deberia causar problemas muy graves

        */

        /*
        EXPLICACION BLOQUE LEVANTAR SD 
        incluye: levantado, borrado

        Condiciones para levantar datos de la sd:
        - tengo sd: da
        - tengo net: levanto datos solo si se que tengo internet
        - la lista compartida no esta muy llena: es para darle prioridad a los
            datos que ya tenemos (prioridad a los mas recientes)

        Si entramos luego pasamos al while. Condiciones
        - la lista no se satura a MAX_SIZE_LISTA-10
        - batchCounter > 0: levantamos de a 20~ datos 

        ¿Como funciona extractSdBuffer?
        Levanta de a un dato de la sd. 
        Si llegamos a EOF, borramos el archivo.
        Sino, cada nroCont datos que levantamos, guardamos posAux en un archivo       
        */

        
        
        if (resp >= 0 && MiDato.statusSd == 0 && listaCompartida.size() < 20) {
            //hay nt && hay sd && hay espeacio
            //abro el archivo
            // f1 = openFile(bufferOriginal,false);
            std::string linea;
            int batchCounter = BATCH_MAX_SIZE; //levantamos de a maximo -- datos la pasada
            // Vamos a llenar la lista hasta un MAX_SIZE - 10 por riesgo de que
            // se rebalse y vuelva a mandar los datos a sd
            // while(listaCompartida.size() < MAX_SIZE_LISTA-10 && batchCounter > 0) {

                // levanto la linea. Err no se esta usando
                linea.clear();
                // int err =  extractSdBuffer(&linea,20);
                int err = levantarDatosPendientes(&linea);

                // if (err < 0) {
                //     printf("Se intena levantar dato pero se estan borrando %d\n", err);
                // }


                //verifico si la linea esta vacia
                if (linea.empty()) {
                    // printf("Linea vacia, cortando el while\n");
                    // printf("$");
                    // break;
                } else {
                    //caso que la linea si tiene algo
                    char bufferDato[linea.size()];
                    memset(bufferDato,0,sizeof(bufferDato));  // Limpieza del buffer previametne creado
                    strncat(bufferDato, linea.c_str(), linea.size());
                    // printf("Dato levantado: %s \n", bufferDato);

                    // printf("Se levantó el dato %s \n", bufferDato);
                    printf("-S-");
                    
                    listaCompartida_mutex.lock();
                    listaCompartida.push_back(bufferDato);
                    listaCompartida_mutex.unlock();

                }
                batchCounter--;
            // }

            // led_blue = 0;
        }
        
        // ------- FIN de bloque de levantar datos SD ---------

       

        // ------- INICIO bloque no tengo SD y guardo algo de datos ----------
        // lo que hace este bloque es que si toy hasta la teta de datos
        // empiezo a sacar los de atras.
        // lo de no tener SD es medio redudante pero cumple su proposito
        listaCompartida_mutex.lock();
        while (resp < 0 && MiDato.statusSd != 0 && listaCompartida.size() > SIZE_SIN_SD) {
            listaCompartida.pop_back();
            printf("-Borrando dato-\n");
        }
        listaCompartida_mutex.unlock();

        // --------- FIN de bloqeu no tengo SD y toy hasta la teta -----------


          
        fflush(stdout);
        //wait us ta en µs. Si le pones cada 100ms da el efecto que te rompe las bolas
        // intentando mandar el ultimo dato hasta que mida uno nuevo.
        // No es algo grave pero si es algo medio molesto. A efecto de esto, 
        // voy a subir la cant de vueltas hasta recofigurar la hora
        wait_us(100000); // Espero sin dormir EN TEORIA
        trigger();
        //printf("\n");
    }
   
    return 0;
}

/**
* @brief: Metodo para refrescar el wachdog
*/
void trigger(){ 
    Watchdog::get_instance().kick();
    //printf("watchdog refrescado\n");
    fflush(stdout);
}

/**
*   @brief Metodo para montar una configuracion de partciones especificas, este caso se montan dos particiones,
         ademas hace una breve comprobacion de la memoria sd que guarda en un struc global llamado MiDato, dicha base del struct la puede encontrar en el archivo main.h
*   @param *fs1: Puntero a objeto LittleFileSystem
*   @param *fs2: Puntero a objeto Fat32(preferentemente dado la configuracion que se usa en el proyecto) 
*   @param *part1: Puntero a objeto MBRBlockDevice o BlockDevice 
*   @param *part2: Puntero a objeto MBRBlockDevice o BlockDevice
*/
void protocoloMonturaParticiones(FileSystem *fs1,FileSystem *fs2,BlockDevice *part1,BlockDevice *part2){
    MiDato.statusSd=initBlockDevice(part1);
    MiDato.statusSd=MiDato.statusSd==0 ? initBlockDevice(part2):1;
    MiDato.statusSd=MiDato.statusSd==0 ? montarFileSystem(fs1, part1):1;
    MiDato.statusSd=MiDato.statusSd==0 ? montarFileSystem(fs2, part2):1; //Probar y reemplazar por la linea de arriva en caso de que funcione 
}

/**
*   @brief Metodo para desmontar una configuracion de partciones especificas, este caso se desmontan dos particiones
*   
*   @param *fs1: Puntero a objeto LittleFileSystem
*   @param *fs2: Puntero a objeto Fat32(preferentemente dado la configuracion que se usa en el proyecto) 
*   @param *part1: Puntero a objeto MBRBlockDevice o BlockDevice
*   @param *part2: Puntero a objeto MBRBlockDevice o BlockDevice
*/
void protocoloDesmonturaParticiones(FileSystem *fs1,FileSystem *fs2,BlockDevice *part1,BlockDevice *part2){
    desmontarFileSystem(fs1);
    desmontarFileSystem(fs2);
    desinitBlockDevice(part1);
    desinitBlockDevice(part2);
}

/**
* @brief Metodo para detectar correctamente el pulso de la paleta emitido por el optoacoplador acoplado al motor dado que este no emite un pulso cuadrado sino que mas bien el pulso tiene froma de M o forma de murcilago
* por lo cual primero se detecta el primer pico mayor aproximadamente y luego el pico menor en ese momento se sabe que esta pasando un pulso. Para mas informacion ver informe(introducir pagina del informe y que version del informe)
*/
void detectarPulsoPaleta(){ //PUNTO CRITICO del programa
    //paleta=signo2=0;
    //--Espero el paso  de un ciclo completo para lograr la sincronizacion-- ????
    //--Este caso aplica cuando el pulso tiene forma de M y no es un pulso como tal
    /*while((inAdc_5.read())>0.4) wait_us(1000);
    while((inAdc_5.read())<0.4) wait_us(1000);*/

    //En este caso detecto si estoy en un flanco ascendente 
    while((inAdc_5.read())>0.2) wait_us(100);
    while((inAdc_5.read())>0.6) wait_us(100);
    pinDescarga=0;  
    pinGenerador=1;   // Pongo en "1" el pin PTB9, de esta forma genero una señal auxiliar para sincronizar la toma de muestras
}

/**
*   @brief Metodo para tomar n muestras de los canales del adc, dicha cantidad de muestras estan 
*   seteadas en la variable global "n_muestras", dicha cantidad de muestras es hasta 45 veces 
*   porque de esta forma se obtiene el ancho del pulso que es = al ancho del pulso de la señal de paleta, 
*   y luego en este tiempo se toma las muestras de la señales signo y paleta. Este metodo solo muestrea NO saca promedios
*/
void tomarMuestras(){
    float aux_descarga = 0;
    signo_aux=paleta=0;
    for(int i=0;i<n_muestras;i++){ 
        aux_descarga = inAdc_4.read();    
        if(aux_descarga> MiDato.descarga){ MiDato.descarga = aux_descarga;}  
        MiDato.campoStandard += inAdc_2.read();         
        MiDato.campoBueno += inAdc_3.read();         
        MiDato.tempInterna += inAdc_6.read()*330;    // Valor*100/65536  
        //--Logica Signo(Explicado en el informe general del proyecto)-- 
        signo_aux = inAdc_1.read();      
        paleta = inAdc_5.read();
        signo = ((signo_aux>0.5 && paleta>0.5) || (signo_aux<=0.5 && paleta<=0.5)) ? signo+1:signo-1;
    }    
}

/**
*   @brief Metodo que determina el signo, estado de la bateria, velocidad del motor, 
*   saca promedios de las muestras tomadas guardando dichos promedios en "dataADC" 
*   para luego ser enviados via web
*/
void acondicionamientoDatos(){
    pinGenerador=0;                 // Pongo en "0" el  pin PTB9, de esta forma se pone en "0" logico la señal generada de forma auxiliar 
            
    //--Determino Signo--
    signo=signo>=0?1:-1;           //Determino el signo

    //--Saco Promedios y Guardo--
    MiDato.campoStandard = MiDato.campoStandard*3300*((float)signo)/n_muestras; //*3300*((float)signo)
    MiDato.campoBueno = MiDato.campoBueno*3300*((float)signo)/n_muestras; //*3300*signo
    MiDato.tempInterna = MiDato.tempInterna/n_muestras;
    MiDato.descarga = MiDato.descarga*3300.0;           // Antes 1000
    medicionBat();                                      // Mido el valo actual del voltaje de la bateria
    MiDato.nrpm = NRPM;                                 // Guardo la velocidad del motor en RPM

    //--En caso de que el adc y/o las variables se vuevan locos dando valores muy grandes en los campos de MiDato, a los mismos se le van a asignar un valor grande negativo para indicar que algo anda mal
    MiDato.campoStandard = MiDato.campoStandard > 99000 || MiDato.campoStandard < -99000? -90000: MiDato.campoStandard ;
    MiDato.campoBueno = MiDato.campoBueno > 99000 || MiDato.campoBueno < -99000? -90000 : MiDato.campoBueno ;
    MiDato.tempInterna = MiDato.tempInterna > 999 || MiDato.tempInterna < -999 ?  -999 :  MiDato.tempInterna;
    MiDato.descarga = MiDato.descarga  > 99000 || MiDato.descarga  < -99000 ? -90000: MiDato.descarga;                
    MiDato.voltBat = MiDato.voltBat  > 99 || MiDato.voltBat  < -99 ? -99 : MiDato.voltBat;                
}

/**
*   @brief Metodo que mide el voltaje de la bateria y lo guarda en un struct global
*/
void medicionBat(){
     //--Estado de la bateria--
    int valor1 = inAdc_8.read()*3300;        // Referencia 1 de la fuente;      
    int valor2 = inAdc_7.read()*3300;        // Referencia 2 de la fuente;    
    /*k=8.02 proporción que de la el valor de voltaje
      ejemplo (ad1-ad2)*K=(2.96-1.47)*8.04*/
    MiDato.voltBat = (valor2-valor1)*(0.008499328); // Guardo valor del voltage de bateria 0.008599328
}

/**
*   @brief Metodo para descargar circuito RC
*/
void descargaRc(){
    pinDescarga = 1;
    led_red = 0;
    wait_us(300000);
    led_red = 1; 
    pinDescarga = 0;
}

/**
*   @brief Metodo que cuenta las vueltas del motor durante un segundo mediante una interrupcion de entrada
*   @param *Contador: Puntero a la variable contador que almacena la cantidad de vueltas en un segundo 
*/ 
void Int_Contar(int *Contador){
    *Contador = (*Contador < 1000) ? *Contador+1 : 0;
}  

/**
*   @brief Metodo para sacar la velocidad del motor en rpm por segundo
*/
void Contar_Vueltas (){
    static int Contador=0;
    NRPM=Contador*60*(50.7/452); // 50.7Hz valor obtenido de un tacometro externo al motor
                                 // 452Hz valor obtenido  de tacometro del motor
                                 // Se obtiene un factor de conversion de frecuencia
    Contador=0;
    Sensor.rise(callback(Int_Contar,&Contador));    // Cuenta cuantos pulso entraron en 1 segundo mediante una interrupcion de 1 segundo con una resolucion de 1 ms
}

/**
*   @brief Metodo que obtiene el nro de serie del microcontrolador de la placa y lo guarda en una variable "nroSeriaPlaca" de un strut tipo "Dato"(definida en main.h) en formato string y hexadecimal
*
*   @param MiDato: Puntero a un struct tipo Dato(definida en main.h)
*/
void getUidString(Dato *MiDato){
    stringstream stream;
    string hex_string;
    stream << setfill('0') << setw(8) << hex << UID[0] << UID[1]<< UID[2]; // UID es una cosntate que contiene la direccion del registro y se encuentra en main.h
    hex_string = stream.str();
    strncpy(MiDato->nroSeriaPlaca, hex_string.c_str(),  sizeof(MiDato->nroSeriaPlaca));
}


#include "MK64F12.h"  // acceso a registros del K64F

void mostrarCausaReinicio() {
    uint8_t srs0 = RCM->SRS0;
    uint8_t srs1 = RCM->SRS1;

    printf("Causa del reinicio:\n");

    if (srs0 & RCM_SRS0_WAKEUP_MASK)     printf(" - Wakeup\n");
    if (srs0 & RCM_SRS0_LVD_MASK)        printf(" - Low Voltage Detect\n");
    if (srs0 & RCM_SRS0_LOC_MASK)        printf(" - Loss of Clock\n");
    if (srs0 & RCM_SRS0_LOL_MASK)        printf(" - Loss of Lock\n");
    if (srs0 & RCM_SRS0_WDOG_MASK)       printf(" - Watchdog\n");
    if (srs0 & RCM_SRS0_PIN_MASK)        printf(" - Reset por Pin (botón)\n");
    if (srs0 & RCM_SRS0_POR_MASK)        printf(" - Power-on Reset\n");

    if (srs1 & RCM_SRS1_LOCKUP_MASK)     printf(" - Lockup (fallo crítico CPU)\n");
    if (srs1 & RCM_SRS1_SW_MASK)         printf(" - Software Reset\n");
    if (srs1 & RCM_SRS1_MDM_AP_MASK)     printf(" - MDM-AP System Reset\n");
    if (srs1 & RCM_SRS1_SACKERR_MASK)    printf(" - Stop Mode Acknowledge Error\n");
}
