#include "Cliente_TCP.h"
#include <cstdio>

/**
*   @brief Metodo que implementa conexion por socket hasta n veces(n veces se modifica directamente en este metodo, detalle a corregir)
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
        if(err!=0){
            socket->close();
            return -1;
        } 
        err = socket->connect(ipServer,portServer);
        printf("Intento de conexión al servidor: %d\r\n", err);
        if(err!=NSAPI_ERROR_OK){
            socket->close();
            wait_ms(5000);
            count++;
        }             
    }while(err!=NSAPI_ERROR_OK && count <3);

    return err;
}


/**
*   @brief Metodo que implementa la conexion cliente tcp(eth+socket)
*
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet 
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*
*   @return Respuesta del objeto TCPSocket
*/
int conexionCliente(TCPSocket* socket, EthernetInterface* eth,const char *ipServer,int portServer){
    int flag=0;
    //--Configuracion y Configuracion del cliente(molino) mediante EthernetInterface --
    printf("\n######### Cliente TCP iniciado ##########\n\r");
    //La linea de abajo es en caso de que haya que configurar el eth manualmente
    //if( NSAPI_ERROR_OK != net.set_network(staticIp,netMask,gateway)){ printf("Static IP setting Error\n");}    
    if(0 != eth->connect()){
        printf("Error de conexion en la interfaz eth\n");
        flag=-1;
    }
    printf("IP cliente: '%s'\n\r", eth->get_ip_address());

    //socket.set_blocking(false);
    //--Conexion con servidor mediante TCP--
    if(connectToServer(socket, eth,ipServer,portServer)!=NSAPI_ERROR_OK){   
        printf("Error al conectarse al servidor!\n");
        flag=-2;
    }
    if(flag<0) eth->disconnect();
    return flag;
}

/**
*   @brief Metodo que envia datos atravez de la red
*
*   @param socket: Puntero a un socket tipo TCP
*   @param data: Vector con los datos a enviar
*   @param tamData: Tamaño en bytes del vector que se quiere enviar
*
*   @return Respuesta del objeto TCPSocket
*/
int sendData(TCPSocket *socket,char *data,int tamData) //Ver como pasar la direccion de memoria y no una copia
{
    int resp;
    //char *p = reinterpret_cast<char *>(dataADC);
    resp = socket->send(data, tamData); //VER como no hardcodear el 32, pasar tam por otro argumento de la funcion

    //resp = socket->send(p, sizeof(dataADC)); //el sizeof me genera un 4 cuando deberia ser 32
    
    //printf("tam dataADC: %d\n",sizeof(dataADC));
    printf("datos: %s\n",data);
    /*printf("Datos: ");
    for(int i=0;i<8;i++) printf("%f - ",dataADC[i]);
    printf("\n");*/
    
    return resp;
}