#include "PinNames.h"
#include "mbed.h"
#include "EthernetInterface.h"
#include <string>
#include <iostream>

using namespace std;

AnalogIn analog_value_a(A0);          // A0 = Signo
AnalogIn analog_value_b(A1);          // A1 = Campo standard
AnalogIn analog_value_c(A2);         // A2 = Campo tiempo bueno
AnalogIn analog_value_d(A3);         // A3 = Descarga
AnalogIn analog_value_e(A4);         // A4 = Senial Paleta

DigitalOut led(LED3);                   // LED azul
DigitalOut pinDescarga(PTB23,0);        // Para descargar el RC del canal de descarga

const char ipServer[] = "200.16.17.162";
const int portServer = 45000;

float dataADC[5];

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

int sendData(TCPSocket* socket)
{
    int resp;
    dataADC[0] = analog_value_a.read()*3300;
    dataADC[1] = analog_value_b.read()*3300;
    dataADC[2] = analog_value_c.read()*3300;
    dataADC[3] = analog_value_d.read()*3300;
    dataADC[4] = analog_value_e.read()*3300;
    char *p = reinterpret_cast<char *>(dataADC);
    resp = socket->send(p, sizeof(dataADC));
    return resp;
}


int main()
{   int resp;
    
    int err, err2;

    led.write(1);
    printf("######### Cliente TCP iniciado ##########\n\r");

    EthernetInterface eth;
    // La línea de abajo es por si hay que configurar el IP del molino a manopla
    //eth.set_network("10.0.1.53","255.255.255.0","10.0.1.1");
    eth.connect();

    printf("IP cliente: '%s'\n\r", eth.get_ip_address());

    int contador = 0;
    int input = 0;
    
    do{
        TCPSocket socket;
        socket.set_blocking(false);
        
        if(connectToServer(&socket, &eth)!=NSAPI_ERROR_OK)
        {   
            printf("Error al conectarse al servidor!");
            exit(1);
        }

        do{
            cout<<"Ingrese un número mayor a cero para una nueva lectura:"<<endl;
            cin>>input;
            resp = sendData(&socket);

            if(resp>0)
                printf("Bytes enviados: %d\r\n", resp);
            else
            {
                printf("El servidor parece haberse desconectado (%d). Reintentando en 5 segundos!\r\n",resp);
                wait_ms(5000);
                socket.close();
                continue;
            }
        
        }while(resp>0 && input!=0);
                
        if(input==0)
        {
            socket.close();
            break;
        }
            
    }while(input!=0);

    printf("****** Sesión finalizada! *******\r\n");
    
    eth.disconnect();
    return 0;
 
    /*do{
        dataADC[0] = analog_value_a.read()*3300;
        dataADC[1] = analog_value_b.read()*3300;
        dataADC[2] = analog_value_c.read()*3300;
        dataADC[3] = analog_value_d.read()*3300;
        dataADC[4] = analog_value_e.read()*3300;
        
        printf("CH1: %f mV - CH2: %f mV - CH3: %f mV - CH4: %f mV - SenialPaleta: %f \r\n", dataADC[0],dataADC[1],dataADC[2],dataADC[3],dataADC[4]);
        char *p = reinterpret_cast<char *>(dataADC);
        resp = socket.send(p, sizeof(dataADC));
        
        if(dataADC[3]>500)
        {
            pinDescarga = 1;
            led.write(0);
        }
        
        wait_ms(1000);
        led.write(1);
        //resp = socket.recv(&buffer, sizeof buffer);
        //printf("Respuesta recibida: %s\r\n", to_string(buffer).c_str());
          
    }while(resp!=0);
        
    socket.close();
    eth.disconnect();
    printf("Saliendo...\r\n");*/
}

/*#include "mbed.h"
#include "EthernetInterface.h"
#include "netbuf.h"
#include "NetworkAPI/buffer.hpp"
#include "NetworkAPI/tcp/socket.hpp"

using namespace network;

// Network interface
EthernetInterface net;

// Socket demo
int main()
{
    // Bring up the ethernet interface
    printf("Ethernet socket example\n");
    net.connect();

    // Show the network address
    SocketAddress a;
    net.get_ip_address(&a);
    printf("IP address: %s\n", a.get_ip_address() ? a.get_ip_address() : "None");

    // Open a socket on the network interface, and create a TCP connection to mbed.org
    TCPSocket socket;
    socket.open(&net);

    //net.gethostbyname("ifconfig.io", &a);
    net.gethostbyname("10.0.1.56", &a);
    a.set_port(5000);
    socket.connect(a);
    printf("Conexión establecida...");
    char sbuffer[] = "GET / HTTP/1.1";
    
     
    //int scount = socket.sendto(a, sbuffer.toString().c_str(), sizeof sbuffer);
    int scount = socket.sendto(a, sbuffer, sizeof sbuffer);
    //send(sbuffer, sizeof sbuffer);
    // Send a simple http request
    /*
    char sbuffer[] = "GET / HTTP/1.1\r\nHost: ifconfig.io\r\n\r\n";
    int scount = socket.send(sbuffer, sizeof sbuffer);
    printf("sent %d [%.*s]\n", scount, strstr(sbuffer, "\r\n") - sbuffer, sbuffer);

    // Recieve a simple http response and print out the response line
    char rbuffer[64];
    int rcount = socket.recv(rbuffer, sizeof rbuffer);
    printf("recv %d [%.*s]\n", rcount, strstr(rbuffer, "\r\n") - rbuffer, rbuffer);
    */
    // Close the socket to return its memory and bring down the network interface
/*    socket.close();

    // Bring down the ethernet interface
    net.disconnect();
    printf("Done\n");
}*/