#include "Cliente_TCP.h"
#include <cstdio>

/**
*   @brief Metodo que ejecuta las operaciones correspondientes para llevar a cabo la conexion
*   a un servidor, una vez invocado dicho metodo, el mismo 
*   intentara conectar con el servidor un maximo de 5 veces
*   
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet 
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*
*   @return err: respuesta del objeto TCPSocket
*/
int connectToServer(TCPSocket *socket, EthernetInterface *eth,const char *ipServer,int portServer)
{
    int err = 0;
    int count = 0; 
    printf("IpServer: %s\nPortServer:%d\n",ipServer,portServer);
    fflush(stdout);
    do{
        err = socket->open(eth);
        printf("Intento de apertura de socket: %d\r\n", err);
        if(err!=0) return -1;
        err = socket->connect(ipServer,portServer);
        printf("Intento de conexión al servidor: %d\r\n", err);
        if(err!=NSAPI_ERROR_OK){
            socket->close();
            wait_ms(5000);
            count++;
        }             
    }while(err!=NSAPI_ERROR_OK && count <4);

    return err;
}


/**
*   @brief Metodo para que conecta al etc mas la conexion del socket completando asi toda la conexion al cliente tcp
*
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet 
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*
*   @return Respuesta del objeto TCPSocket
*/
int conexionCliente(TCPSocket* socket, EthernetInterface* eth,const char *ipServer,int portServer){
    //--Configuracion y Configuracion del cliente(molino) mediante EthernetInterface --
    printf("######### Cliente TCP iniciado ##########\n\r");
    //La linea de abajo es en caso de que haya que configurar el eth manualmente
    //if( NSAPI_ERROR_OK != net.set_network(staticIp,netMask,gateway)){ printf("Static IP setting Error\n");}    
    if(0 != eth->connect()){
        printf("Error connecting\n");
        return -1;
    }
    printf("IP cliente: '%s'\n\r", eth->get_ip_address());

    //socket.set_blocking(false);
    //--Conexion con servidor mediante TCP--
    if(connectToServer(socket, eth,ipServer,portServer)!=NSAPI_ERROR_OK){   
        printf("Error al conectarse al servidor!");
        return -2;
    }
    return 0;
}

/**
*   @brief Metodo que envia datos atravez de la red
*
*   @param socket: Puntero a un socket tipo TCP
*   @param dataADC: vector con los datos a enviar
*
*   @return Respuesta del objeto TCPSocket
*/
int sendData(TCPSocket *socket,float dataADC[]) //Ver como pasar la direccion de memoria y no una copia
{
    int resp;
    char *p = reinterpret_cast<char *>(dataADC);
    resp = socket->send(p, sizeof(dataADC));

    /*printf("Datos: ");
    for(int i=0;i<8;i++) printf("%f - ",dataADC[i]);
    printf("\n");*/
    
    return resp;
}