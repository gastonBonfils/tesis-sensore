//#include "PinNames.h"
/*
*Notas:
*   Inclir Datos del programa luego segun estandar de doxygen
*   Se utiliza la version 5.15 de mbed OS
*   Seleccionar en target la placa sino no funciona el compilador
*/
#include "mbed.h"
#include "main.h"
#include "Mis_Librerias/mis_librerias.h"
#include "NTPClient.h"
//--Lib que podria eliminar en teoria--
/*#include <cmath>
#include <cstdio>
#include <cstring>
#include <fstream>
#include<math.h>
#include <string>*/

using namespace std;

//**********Constantes**********
#define NUM_SAMPLES 1024
const int n_muestras = 15; //! Nro de muestras a tomar en los adc

//**********Variables**********
//--Comunes--
float dataADC[8]={1,2,3,4,5,6,7,8};    //! Guardar lecturas de las entradas ADC [Campo standard, Campo Tiempo Bueno, Temp interna del disp, Descarga, NADA , Volt Bateria, Velocidad NRPM, Porcentaje Velocidad]
int signo=-3;            //! Guardar y indica el cambio de fase de las señales, pero si la misma no ingresa al ciclo correspondiente muestra el valor de -3 que indicaria un error en el dato, por problema de sofware
//int conta2=0;            //! Contador que se utiliza para sacar el promedio de cambio de signo
float valor1=0,valor2=0; //! Variables para el calculo utilizado para ver el estado de la bateria.
float pw;                //! Para setear el pwm;  signal pulse width from 0 to 1 0% a 100%
float paleta=0;          //! Guardar el promedio de la señal de paleta, //CREO QUE NO SE USARIA MAS ESTA VARIABLE
float signo2=0;          //! Guardar el promedio de la señal del signo
//float Campo_Tormenta;
//float Campo_Bueno;   

//--Tiempo--
Ticker contMs;  //! Interrupcion que se ejecuta cada 1ms y sirver para contar los milisegundos
int ms=0;       //! Contador de milisegundos que se incrementa cada 1ms resetea al llegar a 1000 ms

//--Motor--
int Contador=0; 
bool ON_motor = true;   //! Arranque de motor
float NRPM=0;           //! Rpm del motor
float ef=0,e=0,es=1650; //! Control realimentado de motor: ef: - e: - es:Velocidad de giro del motor en RPM

//--Network--
//Cliente
EthernetInterface eth;
const char staticIp[] = "10.0.1.53";    //! Static IP del cliente(el molino viejo en este caso)
const char netMask[] = "255.255.255.0"; //! NetMask del cliente
const char gateway[] = "10.0.1.1";      //! Gateway del cliente
//Servidor
TCPSocket socket;
const char ipServer[] = "200.16.17.162"; //! Ip del Servidor
const int portServer = 45000;            //! Puerto del Servidor, usar 58001 para molino viejo

//--ADC--
AnalogIn inAdc_1(A0);   //! A0   = Signo
AnalogIn inAdc_2(A1);   //! A2   = Campo standard
AnalogIn inAdc_3(A2);   //! A1   = Campo tiempo bueno
AnalogIn inAdc_4(A3);   //! A3   = Descarga
AnalogIn inAdc_5(A4);   //! A4   = Señal Paleta //CREO QUE NO SE USARIA MAS ESTA VARIABLE
AnalogIn inAdc_6(A5);   //! A5   = Temperatura interna del dispositivo
AnalogIn inAdc_7(PTC8); //! PTC8 = Referencia ad1 divisor resistivo 
AnalogIn inAdc_8(PTC1); //! PTC1 = Referencia ad2 divisor resistivo
AnalogIn inAdc_9(PTC9); //! PTC9 = Lectura de pote para ver variación de velocidad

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
LittleFileSystem fs("fs");

//****Funciones Predeclaradas****
//*******************************
void detectarPulsoPaleta();
void tomarMuestras();
void acondicionamientoDatos();
void descargaRc();

//--Funciones de tiempo--
void contMiliSeconds(); 

//--Funciones a borrar--
InterruptIn irq(BUTTON1);

int main()
{
    //Falta meter velocidad del motor con las funciones
    //--Variables--
    int resp=-4,cont1=-1,seg=0; //Importante que resp=-4 y cont1 sean menor a 1
    //const char *bufferOriginal="fs/original.txt",*bufferCopia="fs/copia.txt",*nameBBDD="fs/bbdd/bbdd.txt",*nameBBDDCopia="fs/bbdd/bbddCopia.txt"; //fstream no crea carpetas por lo cual a y fs/bbdd tengo que crearla previamente, a fs no hace falta porque se crea cuando inicializo la sd
    const char *bufferOriginal="fs/original.txt",*bufferCopia="fs/copia.txt",*nameBBDD="fs/bbdd.txt",*nameBBDDCopia="fs/bbddCopia.txt";
    bool flag_aux=false;  
    

    erase(bd);
    montarFileSystem(&fs, &bd);
    
    //RECORDAR ELIMINAR ESTAs LINEAS CUANDO YA ESTE LISTA LA PROGRAMACION PARA NO BORRAR POR ERROR LOS DATOS
    deleteFile(bufferOriginal,false); 
    deleteFile(bufferCopia,false);
    deleteFile(nameBBDDCopia,false);
    deleteFile(nameBBDD,false);

    configInitDate(1256729737,&contMs); //Deberia ejecutar esta funcion cuando ya tengo el numero de referencia sino, no deberia, en su lugar deberia ponerla en un bucle hasta que conecte el tcp y obtenga el dato
    
    //Ver si pase bien los argumentos
    //Tick_Contador.attach(callback(Contar_Vueltas,(&NRPM,&Sensor)), 1.0); //Inicio una interrupcion cada 1 segundo para medir la velocidad del motor


    while(true){ //CAMBIAR a solo true el while asi arranca
        //--Variables para cada vuelta de bucle
        string linea;
        char bufferFecha[24]={""},bufferDato[85]={""}; //NOTA: Si hago un vector de 100 pos es como que se desborda y pisa otros datos

        //--Limpieza de arrays--
        //for(int i=0;i<(sizeof(dataADC)/sizeof(dataADC[0]));i++) dataADC[i]=0;  // sizeof(dataADC)/sizeof(dataADC[0]): Longitud del vector
        memset(dataADC, 0, sizeof(dataADC)/sizeof(dataADC[0])); // sizeof(dataADC)/sizeof(dataADC[0]): Longitud del vector
        memset(bufferDato,0,sizeof(bufferDato)); //El tamaño de una poscion en un array char es un byte por lo cual el nuero de bytes es igual al numero de posiciones
        memset(bufferFecha,0,sizeof(bufferFecha));

        //-Arranque suave del motor-
        /*while(ON_motor==true){
            arrancarSuaveMotor(&out,&pw);   
            ON_motor=false;   
        }*/

        //--Inicio el cliente TCP--
        if(resp<0 && (cont1>9 || cont1<0)){ //podria implementar un contador que cada ciertos ciclos conecte 
            resp=connectionClient(&socket,&eth,ipServer,portServer,true);
            cont1=0;
        }
        else if(resp<0 && (cont1<10 || cont1<0)) cont1++;

        //realimentacionMotor(&out,&ef,1650,NRPM,&pw);    // Relimentación para control de motor   
        //detectarPulsoPaleta();                          // Detecto cuando estoy dentro del pulso ya que no es una onda cuadrada perfecta
        //tomarMuestras();                                // Tomo muestras  
        getDate(bufferFecha,ms);
        //acondicionamientoDatos();                       // Acondiciono datos de las muestras tomadas
        //if(dataADC[3]>=10) descargaRc();                // Descarga del circuito RC en caso de(averiguar caso)
        
        //--Envio de datos y manejo de la SD--
        dataFormat(dataADC, bufferDato, sizeof(dataADC)/sizeof(float),bufferFecha);
        resp=sendData(&socket,bufferDato,81);                                    
        saveDataMemorySd(nameBBDD, nameBBDDCopia, 30,bufferDato,false);   // Base de datos de respaldo en la sd
        //static int contAux=0;
        if(resp<0){ // Caso 1: Corte de internet
        //if(contAux<10){ // Caso 1: Corte de internet
            saveDataMemorySd(bufferOriginal,bufferCopia,5,bufferDato,false);
            printf("dato guardado: %s\n",bufferDato);
            //contAux++;
        } 
        else if (resp>0){    // Caso 2: Vuelve el internet y tengo datos en la sd
        //else if (contAux>9){    // Caso 2: Vuelve el internet y tengo datos en la sd
            //printf("dato enviado: %s\n",bufferDato);
            extractDataMemorySd(bufferOriginal,bufferCopia,5,&linea,false);
            if(linea.size()>2){ //Si tengo un dato para enviar
                //for(int i=0;i<(sizeof(bufferDato)/sizeof(bufferDato[0]));i++) bufferDato[i]=0;
                char buffAux[85];
                memset(buffAux, 0, 85);
                strcat(buffAux, linea.c_str());
                //printf("dato guardado a enviar: %s\n",buffAux);
                sendData(&socket,buffAux,81); //mejorar que cuando extraigo muestra no paso a la siguietne a menos que se haya enviado pero se supone que eso ya esta por la forma de ser
            } 
            else printf("Todos los datos de la sd fueron enviados\n");
            fflush(stdout);
        }
        else printf("Otro Error\n");

        wait_us(500000); //Espero sin dormir EN TEORIA
    }

    eth.disconnect();
    desmontarFileSystem(&fs);
    return 0;
}

/**
*   @brief Metodo usado por una ticker de un 1ms para contar 1000 ms, este metodo se incia apenas hay un cambio de segundos en la hora
*   para contar los milisegundos entre cada segundo que va pasando
*/
void contMiliSeconds(){
    ms=ms>=1000 ? ms=0:ms+10; //10ms * 100 interrupciones = 1000ms
}

/**
* @brief Metodo para detectar correctamente el pulso de la paleta emitido por el optoacoplador acoplado al motor dado que este no emite un pulso cuadrado sino que mas bien el pulso tiene froma de M o forma de murcilago
* por lo cual primero se detecta el primer pico mayor aproximadamente y luego el pico menor en ese momento se sabe que esta pasando un pulso. Para mas informacion ver informe(introducir pagina del informe y que version del informe)
*/
void detectarPulsoPaleta(){// REVISAR PUNTO CRITICO del programa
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
        if(aux_descarga>dataADC[3]){dataADC[3] = aux_descarga;}  
        dataADC[0] += inAdc_2.read();         
        dataADC[1] += inAdc_3.read();          
        dataADC[2] += inAdc_6.read()*330;    // Valor*100/65536  
        signo2 = signo2+inAdc_1.read();      
        paleta = paleta+inAdc_5.read();  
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
    dataADC[0] = dataADC[0]*signo*3300/n_muestras;
    dataADC[1] = dataADC[1]*signo*3300/n_muestras;
    dataADC[2] = dataADC[2]/n_muestras;
    dataADC[3] = dataADC[3]*3300;                //antes 1000
    
    //--Estado de la bateria--
    valor1 = inAdc_8.read()*3300;        // referencia 1 de la fuente;      
    valor2 = inAdc_7.read()*3300;        // referencia 2 de la fuente;    

    /*k=8.02 proporción que de la el valor de voltaje
      ejemplo (ad1-ad2)*K=(2.96-1.47)*8.04*/
    dataADC[5] = (valor2-valor1)*8.207; //Guardo valor del voltage de bateria
    dataADC[6] = NRPM;                  // Guardo la velocidad del motor en RPM  
    dataADC[7] = pw*100;                // Porcentaje velocidad motor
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
