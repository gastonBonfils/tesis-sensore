#include "Cliente_TCP.h"

/**
*   @brief Metodo que implementa conexion por socket hasta n veces(n veces se modifica directamente en este metodo, detalle a corregir)
*   
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet 
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*   @return err: respuesta del objeto TCPSocket
*/
int connectToServer(TCPSocket *socket, EthernetInterface *eth,const char *ipServer,int portServer,bool mostrarMsj){
    //--Variables--
    int err = 0,count = 0;

    if(mostrarMsj==true) printf("IpServer: %s\nPortServer:%d\n",ipServer,portServer);
    do{
        err = socket->open(eth);
        if(mostrarMsj==true) printf("%s\r\n", (err==0 ? "Socket Abierto":"Error en la apertura del socket")); 
        if(err!=0){
            socket->close();
            fflush(stdout);
            return err;
        } 
        err = socket->connect(ipServer,portServer);
        if(mostrarMsj==true) printf("Intento de conexión al servidor: %d\r\n",count+1);
        if(err!=NSAPI_ERROR_OK){
            socket->close();
            wait_us(5000000);
            count++;
        }             
    }while(err!=NSAPI_ERROR_OK && count <3);
    fflush(stdout);
    return err;
}


/**
*   @brief Metodo que implementa la conexion cliente tcp(eth+socket)
*
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet 
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*
*   @return Respuesta del objeto TCPSocket
*/
int connectionClient(TCPSocket* socket, EthernetInterface* eth,const char *ipServer,int portServer,bool mostrarMsj){
    int flag=0;
    //--Configuracion y Configuracion del cliente(molino) mediante EthernetInterface --
    if(mostrarMsj==true) printf("\n######### Cliente TCP iniciado ##########\n\r");
    //La linea de abajo es en caso de que haya que configurar el eth manualmente
    //if( NSAPI_ERROR_OK != net.set_network(staticIp,netMask,gateway)){ printf("Static IP setting Error\n");}    
    if(0 != eth->connect()){
        if(mostrarMsj==true) printf("Error de conexion en la interfaz eth\n");
        flag=-1;
    }
    else if(mostrarMsj==true) printf("IP cliente: '%s'\n\r", eth->get_ip_address());

    //socket.set_blocking(false);
    //--Conexion con servidor mediante TCP--
    if(connectToServer(socket, eth,ipServer,portServer,mostrarMsj)!=NSAPI_ERROR_OK){   
        if(mostrarMsj==true) printf("Error al conectarse al servidor!\n");
        flag=-2;
    }
    if(flag<0) eth->disconnect();
    return flag;
}

/**
*   @brief Metodo que envia datos atravez de la red
*
*   @param socket: Puntero a un socket tipo TCP
*   @param data: Vector tipo char con los datos a enviar
*   @param tamData: Tamaño en bytes del vector que se quiere enviar
*
*   @return Respuesta del objeto TCPSocket
*/
int sendData(TCPSocket *socket,char *data,int tamData){ //Ver como pasar la direccion de memoria y no una copia
    int resp;
    resp = socket->send(data, tamData);
    return resp;
}

/*int sendData(TCPSocket *socket,Dato data,int tamData){ //Ver como pasar la direccion de memoria y no una copia
    int resp;
    char *p = reinterpret_cast<char *>(&data);
    resp = socket->send(p, tamData);
    return resp;
}*/