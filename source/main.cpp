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
#include <stdio.h> 
#include <string>
#include <iostream>

using namespace std;

const char ipServer[] = "200.16.17.162";
const int portServer = 45000;

//**********Constantes**********
#define NUM_SAMPLES 1024

//**********Variables**********
//--Comunes--
int bandera=0;
int i=0;                 // Para usar en el ciclo for
int j=0;                 // agregado pablo
int signo=-3;            // Guardar y indica el cambio de fase de las señales, pero si la misma no ingresa al ciclo correspondiente muestra el valor de -3 que indicaria un error en el dato, por problema de sofware
int conta2=0;            // Contador que se utiliza para sacar el promedio de cambio de signo
int n_muestras = 15;
float z=0;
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
EthernetInterface net;
const uint16_t BROADCAST_PORT = 58001;       // Puerto para molino viejo
const char staticIp[] = "172.18.7.32";  // Static IP
const char netMask[] = "255.255.248.0"; // NetMask 
const char gateway[] = "172.18.3.254";  // Gateway
const char destinoIp[] = "";  

//--ADC--(Cambiar nombres por "inAdc_n" cuando tenga todo copiado)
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

//--Funciones--
void Contar_Vueltas();
void Int_Contar();
void realimentacionMotor();
void cambioSigno();
void tomarMuestras();
void acondicionamientoDatos();
void descargaRc();
int sendData(TCPSocket* );
int connectToServer(TCPSocket*, EthernetInterface*);

//-Opcion 1
void arrancarSuaveMotor();
//-Opcion 2 A PROBAR para reemplazar a "arranqueSuaveMotor()"
void cambioVelocidadMotor(bool ,float ,int ,int ,int );



int main()
{
    int resp;
    int err, err2;
    int contador = 0;
    int input = 0;
    TCPSocket socket;

    led.write(1);
    printf("######### Cliente TCP iniciado ##########\n\r");
    EthernetInterface eth;
    // La línea de abajo es por si hay que configurar el IP del molino a manopla
    //eth.set_network("10.0.1.53","255.255.255.0","10.0.1.1");
    eth.connect();
    printf("IP cliente: '%s'\n\r", eth.get_ip_address());
   
    socket.set_blocking(false);
    
    if(connectToServer(&socket, &eth)!=NSAPI_ERROR_OK)
    {   
        printf("Error al conectarse al servidor!");
        exit(1);
    }
    /*do{
        //cout<<"Ingrese un número mayor a cero para una nueva lectura:"<<endl;
        //cin>>input;
        //resp = sendData(&socket);
        if(resp>0)
            printf("Bytes enviados: %d\r\n", resp);
            
        else
        {
            printf("El servidor parece haberse desconectado (%d). Reintentando en 5 segundos!\r\n",resp);
            wait_ms(5000);
            socket.close();
            continue;
        }
    
    }while(resp>0);*/
            
    /*if(input==0)
    {
        socket.close();
        break;
    }*/
            

    printf("****** Sesión finalizada! *******\r\n");
    
    eth.disconnect();
    return 0;

    //--Comprobacion de errores de ip y conexion--
    /*if( NSAPI_ERROR_OK != net.set_network(staticIp,netMask,gateway)){ printf("Static IP setting Error\n");}    
    if(0 != net.connect()){
        printf("Error connecting\n");
        return -1;
    }

    // Imprimir la direccion IP asignada
    const char *ip = net.get_ip_address();

    //--Configuracion del socket--  
    TCPSocket socket;
    socket.open(&net);
    SocketAddress sockAddr;
    
    //--Mis modificaciones--
    sockAddr.set_ip_address("172.18.7.255");
    sockAddr.set_port(BROADCAST_PORT);*/

    while (true) {
        //--Limpio buffer de datos del ADC--
        for(int i=0;i<(sizeof(dataADC)/sizeof(dataADC[0])) ;i++){ //sizeof(dataADC)/sizeof(dataADC[0]): Longitud del vector
            dataADC[i]=0;
        }

        //--Arranque del motor--
        while(ON_motor)
        {
            //--Envio Datos--
            //--Opcion 1--
            /*
            char *p = reinterpret_cast<char *>(dataADC);
            //int aux = sock.sendto("172.18.7.255", BROADCAST_PORT, p, sizeof(dataADC));
            //int aux = socket.sendto(sockAddr, &dataADC,sizeof(dataADC)); //Probar
            resp = socket.send(p, sizeof(dataADC));*/

            //--Opcion 2--
            resp=sendData(&socket);

            //--Arranque suave del motor--
            //--Opcion 1--
            arrancarSuaveMotor();
            
            //--Opcion 2 para arrancar suave el motor(TODAVIA NO FUE PROBADA ESTA OPCION)
            /*cambioVelocidadMotor(true,0,20,20,2); //Acelero
            cambioVelocidadMotor(false,20,8,20,2); //Freno*/

            ON_motor=false;   
        }

        realimentacionMotor();      // Relimentación para control de motor     
        cambioSigno();              // Algoritmo de cambio de signo
        tomarMuestras();            // Tomo muestras   
        acondicionamientoDatos();   // Acondiciono datos de las muestras tomadas
        descargaRc();               // Descarga del circuito RC

        //--Envio de Datos--
        //--Opcion 1--
        /*char *p = reinterpret_cast<char *>(dataADC);
        //int aux = sock.sendto("172.18.7.255", BROADCAST_PORT, p, sizeof(dataADC));
        //int aux = socket.sendto(sockAddr, &dataADC,sizeof(dataADC));
        resp = socket.send(p, sizeof(dataADC));*/

        //--Opcion 2--
        resp=sendData(&socket);

        /*printf("Enviados: %d\r\n", aux);
        printf("S_singo: %f mV - S_paleta: %f mV - Pro_signo: %f mV - Pro_paleta4: %f mV - FASE:  %f \r\n",dataADC[2],dataADC[1],dataADC[0],dataADC[4],dataADC[3]);    
        printf("-----------------------------------------------------------------------\r\n");*/
        // if (dataADC[0] > 2200||dataADC[1] > 2200) 
        wait(0.5);
    }
}

/**
*   Metodo que arranca de manera suave al motor
*/
void arrancarSuaveMotor(){
    for(z=0;z<21;z++)
    {
        pw=z/20; 
        out.write(pw);  
        wait(2);
    }
    
    
    for(z=21;z>8;z--)
    {
        pw=z/20; 
        out.write(pw);  
        wait(2);
    }
}

/**(TODAVIA NO LO PROBE POR AHORA USO EL METODO LLAMADO "arranqueSuaveMotor")
*   Metodo para acelerar o desacelerar el motor de manera lineal
*   Parametros:
*       bool asDes: Indico si quiero acelerar(true) o frenar(false)
*       float inicio: velocidad inicial, no debe ser mayor a 20, debe ser mayor a "fin" si quiere acelerar y viceversa si quiere desacelerar
*       int fin: velocidad final,  no debe ser mayor a 20, debe ser menor a "inicio" si quiere acelerar y viceversa si quiere desacelerar
*       int tiempo: tiempo minimo de espera entre cada incremento del pwm para acelerar/desacelerar
*/
void cambioVelocidadMotor(bool ascDes,float inicio,int fin,int escala,int tiempo){

    for(float k=inicio;k<=fin;k++){
        //--Determino el valor de salida del pwm y luego lo seteo a la salida--
        if(ascDes==true && k<=fin){pw=k/20;}                //Acelera
        else if(ascDes==false && k>=fin) {pw=(k-fin)/20;}   //Frena
        else {
            printf("Error en el seteo de alguna variable de entrada para la velocidad del motor");
            break;
        }
        out.write(pw);  
        wait(tiempo);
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
* Metodo para cambio de signo
*/
void cambioSigno(){
    paleta=signo2=conta2=0;     //Pongo en cero a estas variables antes de comenzar cada cilco nuevamente 
    
    //--Espero el paso de un ciclo completo para lograr la sincronizacion--
    while((inAdc_5.read())>0.4);                         
    while((inAdc_5.read())<0.4);
    pinDescarga=0;  
    pinGenerador=1;             //Pongo en "1" el pin PTB9, de esta forma genero una señal auxiliar para sincronizar la toma de muestras
}


/*
*   Metodo para tomar n muestras de los canales del adc, dicha cantidad de muestras estan 
*   seteadas en la variable global "n_muestras"
*/
void tomarMuestras(){
    float aux_descarga = 0;
    for(i=0;i<n_muestras;i++){                      //En este ciclo for,se utilizo un contador hasta 45 veces porque de esta forma se obtiene el ancho dle pulso que es = al ancho del pulso de la señal de paleta, y luego en este tiempo se toma las muestras de la señales signo y paleta
        aux_descarga = inAdc_4.read();       // Señal de descarga
        if(aux_descarga>dataADC[3]){dataADC[3] = aux_descarga;}  
        dataADC[0] += inAdc_2.read();        // Campo_Bueno;     
        dataADC[1] += inAdc_3.read();        // Campo_Tormenta;      
        dataADC[2] += inAdc_6.read()*330;       // Valor*100/65536  
        signo2 = signo2+inAdc_1.read();      // Realizo la lectura del ADC de cada parametro, en este caso la del signo y paleta, y las acumulo en sus respectivos acumuladores, que luego se va a dividir por la variable conta2, para obtener el promedio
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
    //--Leo la velocidad actual del motor guardada en NRPM--
    dataADC[6] = NRPM;  // RPM  
    dataADC[7] =pw*100; // Porcentaje velocidad motor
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
    /*dataADC[0] = inAdc_1.read()*3300;
    dataADC[1] = inAdc_2.read()*3300;
    dataADC[2] = inAdc_3.read()*3300;
    dataADC[3] = inAdc_4.read()*3300;
    dataADC[4] = inAdc_5.read()*3300;*/
    char *p = reinterpret_cast<char *>(dataADC);
    resp = socket->send(p, sizeof(dataADC));
    return resp;
}
