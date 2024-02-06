/*
*Notas:
*   Inclir Datos del programa luego segun estandar de doxygen
*   Se utiliza la version 5.15 de mbed OS
*   Seleccionar en target la placa sino no funciona el compilador
*/
#include "LittleFileSystem.h"
#include "MBRBlockDevice.h"
#include "Manejo_Archivos.h"
#include "Manejo_Datos_Sd.h"
#include "Manejo_Filesystem.h"
#include "mbed.h"
#include "FATFileSystem.h"
#include "main.h"
#include "Mis_Librerias/mis_librerias.h"
#include "mbed_wait_api.h"
#include <cstdio>
#include <cstring>
#include <fstream>
#include <iostream>
#include <sstream>
#include <iomanip>

using namespace std;

//**********Constantes**********
const int n_muestras = 15; //! Nro de muestras a tomar en los adc

//**********Variables**********
//--Comunes--
float pw,        //! Para setear el pwm;  signal pulse width from 0 to 1 0% a 100%
      signo=-3,  //! Guardar y indica el cambio de fase de las señales, pero si la misma no ingresa al ciclo correspondiente muestra el valor de -3 que indicaria un error en el dato, por problema de software
      signo2=0,  //! Guardar el promedio de la señal del signo
      paleta=0;                 

Dato MiDato;    //! Estructura que contiene los datos a enviar por socket TCP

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
const char gateway[] = "10.0.1.1";      //! Gateway del cliente
//Servidor
TCPSocket socket;
//const char ipServer[] = "200.16.17.162"; //! Ip del Servidor
const char ipServer[] = "172.18.4.143";  //! Ip de prueba de mi pc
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
DigitalOut led(LED1);                   //! LED rojo
DigitalOut pinDescarga(PTB23,0);        //! Pin para descargar el RC del canal de descarga, por defecto a 0 v
DigitalOut pinGenerador(PTB9,0);        //! Pin para generar una onda cuandrada que ayuda a medir el tiempo, por defecto a 0 v

//--Velocidad de motor mediante interrupcion--
DigitalIn toggle(PTC2);
Ticker Tick_Contador;           //! Interrupciones 
InterruptIn Sensor(PTC2);       //! Interrupcion externa

//--Memoria SD--
BlockDevice *bd = BlockDevice::get_default_instance();
//Sistema de archivos
LittleFileSystem fs1("lfs");
FATFileSystem fs2("fat");


//****Funciones Predeclaradas****
//*******************************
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

//--Funciones a borrar--
void getUidString(Dato *); //Tendria que pasar esta funcion a una de las librerias y despues borrarla
InterruptIn irq(BUTTON1);

int main()
{
    //--Variables--
    int resp   = -4,                                    // Variable para almacenar la respuesta del socket en caso de conexion exitosa o erronea, ES IMPORTANTE QUE INICIALMENTE SEA IGUAL A -4   
        cont1  = -1,                                    // Contador para que el fragmento de codigo que intenta reconectar al servidor sepa en que nro de vuelta esta, IMPORTANTE QUE INICIALMENTE SEA MENOR A CERO
        cont2  =  0,                                    // Contador para la sincronizacion del reloj y respaldo de bbdd cada cierto tiempo
        cont3  =  0,                                    // Contador para hacer una copia actualizada del archivo que contiene los datos no enviados por internet
        posAux =  0;                                    // Variable para registrar la ultima poscion del cursor del archivo "bufferOriginal" en el momento que se extrajo un dato de este para enviarlo por internet, mas concretamente en el else if que maneja el caso en el que vuele el internet y hay datos en la sd para enviar
    const int nroTcp  = 10,                             // Cada cuantas vueltas del bucle while se va a intentar conectar al servidor
              nroSinc = 2592000;                        // Cuando el bucle while llegue a esta cantidad de vueltas el programa va a resincronizar el reloj la placa con un ntp y a guardar una copia de bbdd en otro archivo txt en la sd  2592000
    const char *bufferOriginal = "lfs/bufferDatos.txt", // Ruta donde donde esta el archivo que va a contener los datos que no enviaron porque se corto el internet y posteriormente se van a enviar cuando vuelva el internet
               *nameBBDD       = "fat/bbdd.txt";        // Ruta que va a contener el archivo que va a servir de base de datos local resgistrando todos los datos que se vayan recogiendo
    fstream f1;                                         // Fichero para bufferOriginal
    MBRBlockDevice part1(bd,1),part2(bd,2);             // Particiones para montar sobre la Sd
    
    wait_us(1000000); //Espero un poco antes de seguir simplemente por si algo tiene que iniciar como la SD etc
    getUidString(&MiDato);
    while(connectionEthernet(&eth, true)!=0);
    conexionNtp(&eth); //Configuro fecha y hora

    //--Inicio bloques de particiones y monto los filesystem--
    /*Nota: La memoria Sd(preferentemente de 16 Gb) ya debe estar preconfigurada con sus particiones, yo solamente monto esas particiones existentes
            Para hacer la preconfiguracion deje un programa llamado "particionar_correctamente.cpp" dentro de la 
            misma carpeta source, conectar la sd a la placa y flashear ese programa en la placa, correrlo y listo la sd ya esta configurada*/
    protocoloMonturaParticiones(&fs1, &fs2, &part1, &part2);;
    Tick_Contador.attach(&Contar_Vueltas,1.0); //Interrupcion c/d 1 seg para medir la velocidad del motor
    
    //if(MiDato.statusSd==0) deleteFile(bufferOriginal, true); //BORRAR
    
    if(MiDato.statusSd==0) f1=openFile(bufferOriginal, true);
    medicionBat(); //Mido el valor actual del voltaje de la bateria
    while(1){ //CAMBIAR a solo true el while asi arranca
        if(MiDato.voltBat<voltApagado) {
            deleteData(&f1, bufferOriginal);
            f1.close();
            socket.close();
            eth.disconnect();
            protocoloDesmonturaParticiones(&fs1, &fs2, &part1, &part2); //Desmonto las particiones
            out.write(0); //Apago motor

            //--Bucle para esperar a ver si la bateria se carga por encima del valor umbral mas un 5% extra de ese valor(por eso la multiplicaicon 1.05)--
            /*NOTA
                La multiplicacion de voltApagado*1.05 es para evitar que el programa este saliendo y entrando en este if dado que el voltaje podria fluctuar
                en el valor umbral continuamente. Ejemplo: Si tengo un valor umbral de 12 v pdoria pasar que en una vuetla tenga 11.9, a la siguiente 12.1 y de nuevo podria volver a tener
                11.9, eso provocaria que este entrando en este modo de desmontar la sd  en una vuelta, volviendo a montar la sd y recoger un dato en la siguiente vuelta y luego
                volver a desmontar la sd en la siguiente vuelta de bucle
            */
            while (MiDato.voltBat<(voltApagado*1.05)){
                medicionBat(); 
                wait_us(1000000); 
            } 
            protocoloMonturaParticiones(&fs1, &fs2, &part1, &part2); // Inicio bloques de particiones y monto los filesystem si vuelve a la normalidad el voltaje
            ON_motor=true;                                           // Para indicarle al motor que puede arrancar
        }
        //--Variables para cada vuelta de bucle
        string linea;
        char bufferFecha[22]={""}; //NOTA: Si hago un vector de 100 pos es como que se desborda y pisa otros datos
        
        //--Sincronizo la hora cada cierta cantidad de tiempo para eliminar el error de la hora del rtc y hago una copia de seguridad de la bbdd local de la sd--
        if(cont2<nroSinc) cont2++;
        else{
            cont2=0;
            if(resp>=0) conexionNtp(&eth); //PROBAR
        }

        //--Limpieza de variables--
        memset(bufferFecha,0,sizeof(bufferFecha));
        linea.clear();
        MiDato.descarga=0;
        MiDato.fecha={0};
        MiDato.campoBueno=0;
        MiDato.campoStandard=0;
        MiDato.tempInterna=0;

        //-Arranque suave del motor-
        while(ON_motor==true){
            arrancarSuaveMotor(&out,&pw);   
            ON_motor=false;   
        }

        //--Inicio el cliente TCP--
        if((resp<0 && resp!=NSAPI_ERROR_WOULD_BLOCK) && (cont1>(nroTcp-1) || cont1<0)){ //NSAPI_ERROR_WOULD_BLOCK: error en caso de que se desconecto el cable de internet 
            resp=connectionClient(&socket,&eth,ipServer,portServer,true);
            cont1=0;
        }
        else if((resp<0 && resp!=NSAPI_ERROR_WOULD_BLOCK) && (cont1<nroTcp || cont1<0)) cont1++;                                           

        //--Lectura y Escritura de los sensores/actuadores del dispositivo--
        realimentacionMotor(&out,&ef,1650,0,&pw); //De esta forma en lo llevo a una velocidad sin depender de NRPM, no es necesariamente  lo mejor porque no estaria siendo una realimentacion como tal pero funciona
        detectarPulsoPaleta();           
        tomarMuestras(); 
                    
        //--Obtengo y asigno la fecha en la cual genere el dato--
        getDate(bufferFecha);
        MiDato.fecha=bufferFecha;

        //--Acondiciono y Formateo el Dato para enviar--
        acondicionamientoDatos();
        if(MiDato.descarga>=10) descargaRc(); // Lo pongo aca por el tema del escalado en la funcion acondicionamientoDatos
        MiDato.statusSd=statusSD(bd);
        dataFormat(&MiDato, &linea);
        char bufferDato[linea.size()];
        memset(bufferDato,0,sizeof(bufferDato));  //Limpieza del buffer previametne creado
        strncat(bufferDato, linea.c_str(), linea.size());

        //--Envio de datos y manejo de la SD--
        resp=sendData(&socket,bufferDato,linea.size());   
        if(MiDato.statusSd==0) saveDataMemorySd(nameBBDD,bufferDato,false);   // Base de datos de respaldo en la sd

        //--Caso 1: Corte de internet--
        if(resp<0 && MiDato.statusSd==0){
            f1.seekg(0,f1.end);                       
            f1<<bufferDato<<'\n';
            f1.seekg(0,f1.beg);
        } 
            
        //--Caso 2: Vuelve el internet y tengo datos en la sd--
        else if (resp>=0 && MiDato.statusSd==0) { // && sizeFile(&f1)>80
            extractDataMemory(&f1, bufferOriginal, &linea, 3600);
            if(linea.size()>80 && posAux!=-1){ //Si tengo un dato para enviar
                memset(bufferDato, 0, sizeof(bufferDato));
                strncat(bufferDato, linea.c_str(), linea.size());
                sendData(&socket,bufferDato,linea.size());  //mejorar que cuando extraigo muestra no paso a la siguietne a menos que se haya enviado pero se supone que eso ya esta por la forma de ser
            } 
            fflush(stdout);
        }
        else printf("Posible error de la memoria Sd u otro error\n");
        fflush(stdout);
        wait_us(800000); //Espero sin dormir EN TEORIA
    }
   
    return 0;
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
    paleta=signo2=0; //Pongo en cero a estas variables antes de comenzar cada ciclo nuevamente 
    //--Espero el paso  de un ciclo completo para lograr la sincronizacion-- ????
    while((inAdc_5.read())>0.4) wait_us(1000);
    while((inAdc_5.read())<0.4) wait_us(1000);
    pinDescarga=0;  
    pinGenerador=1;             //Pongo en "1" el pin PTB9, de esta forma genero una señal auxiliar para sincronizar la toma de muestras
}

/**
*   @brief Metodo para tomar n muestras de los canales del adc, dicha cantidad de muestras estan 
*   seteadas en la variable global "n_muestras", dicha cantidad de muestras es hasta 45 veces 
*   porque de esta forma se obtiene el ancho del pulso que es = al ancho del pulso de la señal de paleta, 
*   y luego en este tiempo se toma las muestras de la señales signo y paleta. Este metodo solo muestrea NO saca promedios
*/
void tomarMuestras(){
    float aux_descarga = 0;
    for(int i=0;i<n_muestras;i++){ 
        aux_descarga = inAdc_4.read();    
        if(aux_descarga> MiDato.descarga){ MiDato.descarga = aux_descarga;}  
        MiDato.campoStandard += inAdc_2.read();         
        MiDato.campoBueno += inAdc_3.read();         
        MiDato.tempInterna += inAdc_6.read()*330;    // Valor*100/65536  
        signo2 += inAdc_1.read();      
        paleta += inAdc_5.read();  
    }     
}

/**
*   @brief Metodo que determina el signo, estado de la bateria, velocidad del motor, 
*   saca promedios de las muestras tomadas guardando dichos promedios en "dataADC" 
*   para luego ser enviados via web
*/
void acondicionamientoDatos(){
    pinGenerador=0;                 // Pongo en "0" el  pin PTB9, de esta forma se pone en "0" logico la señal generada de forma auxiliar 
    signo2 = signo2/n_muestras;     // Saco el promedio de la señal del signo ṕara luego hacer la verificacion del cambio de signo
    paleta = paleta/n_muestras;     // Saco el promedio de la señal de la paleta para luego hacer la comparación del cambio de signo
            
    //--Determino Signo--
    if(signo2>0.6) signo=-1;
    if(signo2<0.3) signo=1;                    /*    En esta parte del codigo se obtiene si las señales estan en fase el resultado seria un "0" y 
                                                *   si por algun motivo cambia las condiciones de campo electrico, demuestra el cambio de fase de las    
                                                *   señales, que la señal de signo cambia 180 grados con referencia a la señal generada por la paleta de 
                                                *   molino.
                                                *
                                                *    Como la señal de salida va  en un rango de 0 a 1, donde cero es el nivel 0 logico y 1 es el fondo de escala. 
                                                *   Cuando el codigo llega a este punto del proceso, se compara la señal promediada del signo, y pregunta si es mayor
                                                *   o menor a una cierta cota que en un caso es 0.3 (en este caso deberia ser 0,3333 de forma teorica) y 0.6 (en este caso deberia ser 0,6666 de forma teorica).
                                                *   Esta parte del codigo se genera el  una pregunta en función de la tabla logica de una compuerta XOR
                                                *   
                                                *   Input    Ouput
                                                *   0 0      0
                                                *   0 1      1     Compuerta XOR
                                                *   1 0      1
                                                *   0 0      0
                                                */
    //--Saco Promedios y Guardo--
    MiDato.campoStandard = MiDato.campoStandard*signo*3300/n_muestras;
    MiDato.campoBueno = MiDato.campoBueno*signo*3300/n_muestras; 
    MiDato.tempInterna = MiDato.tempInterna/n_muestras;
    MiDato.descarga = MiDato.descarga*3300;         //antes 1000
    medicionBat();                                  // Mido el valo actual del voltaje de la bateria
    MiDato.nrpm = NRPM;                             // Guardo la velocidad del motor en RPM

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
    int valor1 = inAdc_8.read()*3300;        // referencia 1 de la fuente;      
    int valor2 = inAdc_7.read()*3300;        // referencia 2 de la fuente;    
    /*k=8.02 proporción que de la el valor de voltaje
      ejemplo (ad1-ad2)*K=(2.96-1.47)*8.04*/
    MiDato.voltBat = (valor2-valor1)*(0.008499328); // Guardo valor del voltage de bateria 0.008599328
}

/**
*   @brief Metodo para descargar circuito RC
*/
void descargaRc(){
    pinDescarga = 1;
    led = 0;
    wait(0.3);
    led = 1; 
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
    stream << setfill('0') << setw(8) << hex << UID[0] << UID[1]<< UID[2]; //UID es una cosntate que contiene la direccion del registro y se encuentra en main.h
    hex_string = stream.str();
    strncpy(MiDato->nroSeriaPlaca, hex_string.c_str(),  sizeof(MiDato->nroSeriaPlaca));
}