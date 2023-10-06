//#include "PinNames.h"
/*
*Notas:
*   Inclir Datos del programa luego segun estandar de doxygen
*   Se utiliza la version 5.15 de mbed OS
*   Seleccionar en target la placa sino no funciona el compilador
*/

//#include "InterfaceDigitalOut.h"
#include "mbed.h"
#include "EthernetInterface.h"
#include "mbed_wait_api.h"
#include <cstdio>
#include <new>
#include <stdio.h> 
#include <string>
#include <iostream>

using namespace std;

//**********Constantes**********
#define NUM_SAMPLES 1024

//**********Variables**********
//--Comunes--
bool placaSola = true;   // Para hacer pruebas de la comunicación únicamente, sin necesidad de conectar el sensorE
int bandera=0;
int i=0;                 // Para usar en el ciclo for
int j=0;                 // agregado pablo
int signo=-3;            // Guardar y indica el cambio de fase de las señales, pero si la misma no ingresa al ciclo correspondiente muestra el valor de -3 que indicaria un error en el dato, por problema de sofware
int conta2=0;            // Contador que se utiliza para sacar el promedio de cambio de signo
int n_muestras = 15;
int z=0;
float valor1=0,valor2=0; // Variables para el calculo utilizado para ver el estado de la bateria.
float pw;                // Para setear el pwm;  signal pulse width from 0 to 1 0% a 100%
float dataADC[8]={0};    // Guardar lecturas de las entradas ADC
float paleta=0;          // Guardar el promedio de la señal de paleta
float signo2=0;          // Guardar el promedio de la señal del signo
float Campo_Tormenta;
float Campo_Bueno;   

//--Motor--
int Contador=0; 
bool ON_motor = true;   // Arranque de motor
float NRPM=0;           // Rpm del motor
float ef=0,e=0,es=0;    // Control realimentado de motor

//--Network--
//Cliente
EthernetInterface eth;
const char staticIp[] = "10.0.1.53";    // Static IP del cliente(el molino en este caso)
const char netMask[] = "255.255.255.0"; // NetMask del cliente
const char gateway[] = "10.0.1.1";      // Gateway del cliente
//Servidor
TCPSocket socket;
//const char ipServer[] = "200.16.17.162"; //Ip del Servidor
const char ipServer[] = "10.0.1.56"; //Ip del Servidor
const int portServer = 45000;            //Puerto del Servidor, usar 58001 para molino viejo

//--ADC--
AnalogIn inAdc_1(A0);   // A0   = Signo
AnalogIn inAdc_2(A1);   // A2   = Campo standard
AnalogIn inAdc_3(A2);   // A1   = Campo tiempo bueno
AnalogIn inAdc_4(A3);   // A3   = Descarga
AnalogIn inAdc_5(A4);   // A4   = Señal Paleta
AnalogIn inAdc_6(A5);   // A5   = Temperatura interna del dispositivo
AnalogIn inAdc_7(PTC8); // PTC8 = Referencia ad1 divisor resistivo 
AnalogIn inAdc_8(PTC1); // PTC1 = Referencia ad2 divisor resistivo
AnalogIn inAdc_9(PTC9); // PTC9 = Lectura de pote para ver variación de velocidad

//--PWM--
PwmOut out(PTC3);

//--Digitales--
DigitalOut led(LED1);                   // LED rojo
DigitalOut pinDescarga(PTB23,0);        // Pin para descargar el RC del canal de descarga, por defecto a 0 v
DigitalOut pinGenerador(PTB9,0);        // Pin para generar una onda cuandrada que ayuda a medir el tiempo, por defecto a 0 v

//--Velocidad de motor mediante interrupcion--
DigitalIn toggle(PTC2);
Ticker Tick_Contador;           // Interrupciones 
InterruptIn Sensor(PTC2);       // Interrupcion externa

//****Funciones Predeclaradas****
//*******************************
void detectarPulsoPaleta();
void tomarMuestras();
void acondicionamientoDatos();
void descargaRc();
int conexionCliente();
int sendData(TCPSocket* );
int connectToServer(TCPSocket*, EthernetInterface*);
void Contar_Vueltas();
void Int_Contar();
void realimentacionMotor();
void arrancarSuaveMotor();

int main()
{
    int resp;
    bool flag_aux=false;
        
    if(placaSola){
        int contador = 10;
        while (contador>0) {

            //--Inicio el cliente TCP--
            if(flag_aux==false){
                int bandera=conexionCliente();
                flag_aux=true;
                if (bandera==-1)return -1;  //si no conecta el eth
                else if (bandera==-2)exit(1); //Si no conecta el socket
            }

            resp=sendData(&socket);     // Envio de Datos
            wait_ms(500);
            contador--;
        }

        eth.disconnect();
        return 0;
    }
 
    while (true) {
        //--Limpio buffer de datos del ADC--
        for(int i=0;i<(sizeof(dataADC)/sizeof(dataADC[0])) ;i++){ //sizeof(dataADC)/sizeof(dataADC[0]): Longitud del vector
            dataADC[i]=0;
        }
        //-Arranque suave del motor-
        while(ON_motor==true){
            arrancarSuaveMotor();   
            ON_motor=false;   
        }

        //--Inicio el cliente TCP--
        if(flag_aux==false){
            int bandera=conexionCliente();
            flag_aux=true;
            if (bandera==-1)return -1;  //si no conecta el eth
            else if (bandera==-2)exit(1); //Si no conecta el socket
        }

        realimentacionMotor();      // Relimentación para control de motor   
        detectarPulsoPaleta();      // Algoritmo de cambio de signo
        tomarMuestras();            // Tomo muestras  
        acondicionamientoDatos();   // Acondiciono datos de las muestras tomadas
        descargaRc();               // Descarga del circuito RC  
        resp=sendData(&socket);     // Envio de Datos
        wait_ms(500);
    }

    eth.disconnect();
    return 0;
}
/**
*   Metodo para que conecta al etc mas la conexion del socket completando asi toda la conexion al cliente tcp
*/
int conexionCliente(){
    //--Configuracion y Configuracion del cliente(molino) mediante EthernetInterface --
    printf("######### Cliente TCP iniciado ##########\n\r");
    //La linea de abajo es en caso de que haya que configurar el eth manualmente
    //if( NSAPI_ERROR_OK != net.set_network(staticIp,netMask,gateway)){ printf("Static IP setting Error\n");}    
    if(0 != eth.connect()){
        printf("Error connecting\n");
        return -1;
    }
    printf("IP cliente: '%s'\n\r", eth.get_ip_address());

    //socket.set_blocking(false);
    //--Conexion con servidor mediante TCP--
    if(connectToServer(&socket, &eth)!=NSAPI_ERROR_OK)
    {   
        printf("Error al conectarse al servidor!");
        return -2;
    }
    return 0;
}

/**
*   Metodo que arranca de manera suave al motor
*/
void arrancarSuaveMotor(){
    for(z=0;z<21;z++){
        pw=static_cast<float>(z)/20; 
        out.write(pw);  
        wait_ms(250);
    }
    
    
    for(z=21;z>8;z--){
        pw=static_cast<float>(z)/20; 
        out.write(pw);  
        wait_ms(250);
    }
}

/*
*   Metodo para manejar el motor mediante su realimentacion(ecuacion de motores)
*/
void realimentacionMotor(){
    es=1650; //velocidad de giro 1500 RPM
    e=(es-ef)/3042;
    pw=e;   
    out.write(pw);   
    ef=NRPM*1.6-2400;
}

/*
* Metodo para detectar correctamente el pulso de la paleta emitido por el optoacoplador acoplado al motor dado que este no emite un pulso cuadrado sino que mas bien el pulso tiene froma de M o forma de murcilago
* por lo cual primero se detecta el primer pico mayor aproximadamente y luego el pico menor en ese momento se sabe que esta pasando un pulso. Para mas informacion ver informe(introducir pagina del informe y que version del informe)
*/
void detectarPulsoPaleta(){
    paleta=signo2=conta2=0;     //Pongo en cero a estas variables antes de comenzar cada ciclo nuevamente 
    //--Espero el paso de un ciclo completo para lograr la sincronizacion-- ????
    while((inAdc_5.read())>0.4); 
    while((inAdc_5.read())<0.4);
    pinDescarga=0;  
    pinGenerador=1;             //Pongo en "1" el pin PTB9, de esta forma genero una señal auxiliar para sincronizar la toma de muestras
}

/*
*   Metodo para tomar n muestras de los canales del adc, dicha cantidad de muestras estan 
*   seteadas en la variable global "n_muestras", dicha cantidad de muestras es hasta 45 veces 
*   porque de esta forma se obtiene el ancho del pulso que es = al ancho del pulso de la señal de paleta, 
*   y luego en este tiempo se toma las muestras de la señales signo y paleta. Este metodo solo muestrea NO saca promedios
*/
void tomarMuestras(){
    float aux_descarga = 0;
    for(i=0;i<n_muestras;i++){ 
        aux_descarga = inAdc_4.read();    
        if(aux_descarga>dataADC[3]){dataADC[3] = aux_descarga;}  
        dataADC[0] += inAdc_2.read();         
        dataADC[1] += inAdc_3.read();          
        dataADC[2] += inAdc_6.read()*330;    // Valor*100/65536  
        signo2 = signo2+inAdc_1.read();      
        paleta = paleta+inAdc_5.read();  
    }       
}

/*
*   Metodo que determina el signo, estado de la bateria, velocidad del motor, 
*   saca promedios de las muestras tomadas guardando dichos promedios en "dataADC" 
*   para luego ser enviados via web
*/
void acondicionamientoDatos(){
    pinGenerador=0;                 // Pongo en "0" el  pin PTB9, de esta forma se pone en "0" logico la señal generada de forma auxiliar 
    signo2 = signo2/n_muestras;     // Saco el promedio de la señal del signo ṕara luego hacer la verificacion del cambio de signo
    paleta = paleta/n_muestras;     // Saco el promedio de la señal de la paleta para luego hacer la comparación del cambio de signo
            
    //--Determino Signo--
    if(signo2>0.6) {signo=-1;}
    if(signo2<0.3) {signo=1;}                  /*    En esta parte del codigo se obtiene si las señales estan en fase el resultado seria un "0" y 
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

/*
* Metodo para descargar circuito RC en caso de (averiguar bajo que caso se descargaba)
*/
void descargaRc(){
    if(dataADC[3]>=10){
        pinDescarga = 1;
        led = 0;
        wait(0.3);
        led = 1; 
        pinDescarga = 0;
    }
}

/*
*   Metodo que ejecuta las operaciones correspondientes para llevar a cabo la conexion
*   a un servidor, una vez invocado dicho metodo, el mismo 
*   intentara conectar con el servidor un maximo de 5 veces
*   Parametros:
*       TCPSocket*: Puntero a un socket de tipo TCP
*       EthernetInterface*: Puntero a la interfaz de ethernet 
*   
*   Devuelve:
*       err: respuesta del objeto TCPSocket
*/
int connectToServer(TCPSocket* socket, EthernetInterface* eth)
{
    int err = 0;
    int count = 0;
    
    do{
        err = socket->open(eth);
        printf("Intento de apertura de socket: %d\r\n", err);
        if(err!=0)
            return -1;

        err = socket->connect(ipServer,portServer);
        printf("Intento de conexión al servidor: %d\r\n", err);
        if(err!=NSAPI_ERROR_OK)
        {
            socket->close();
            wait_ms(5000);
            count++;
        }
                   
    }while(err!=NSAPI_ERROR_OK && count <4);

    return err;
}

/*
*   Metodo que envia datos atravez de la red
*   Parametros:
*       TCPSocket*: Puntero a un socket tipo TCP
*   Devuelve:
*       resp: respuesta del objeto TCPSocket
*/
int sendData(TCPSocket* socket)
{
    int resp;
    char *p = reinterpret_cast<char *>(dataADC);
    resp = socket->send(p, sizeof(dataADC));

    printf("Datos: ");
    for(int i=0;i<8;i++) printf("%f - ",dataADC[i]);
    printf("\n");

    return resp;
}

/*
*   Metodo para sacar la velocidad del motor en rpm
*/
void Contar_Vueltas ()
{
    NRPM=Contador*60*(50.7/452); // 50.7Hz valor obtenido de un tacometro externo al motor
                                 // 452Hz valor obtenido  de tacometro del motor
                                 // Se obtiene un factor de conversion de frecuencia
    Contador=0;
    Sensor.rise(&Int_Contar);    // Cuenta cuantos pulso entraron en 1 segundo mediante una interrupcion de 1 segundo con una resolucion de 1 ms
}

/*
*   Metodo para sacar las vueltas del motor en 1 segundo mediante una interrupcion que dura 1 segundo con una resolucion de 1 ms
*/    
void Int_Contar()
{
    Contador = (Contador < 1000) ? Contador+1 : 0;
}  
