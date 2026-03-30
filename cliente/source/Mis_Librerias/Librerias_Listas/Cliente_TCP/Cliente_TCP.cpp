/**
*   @file Cliente_TCP.cpp
*   @brief Manejo de conexiones TCP y envio de datos
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/

#include "Cliente_TCP.h"
#include <cstdio>

/**
*   @brief Metodo que implementa conexion por socket hasta n veces(n veces se modifica directamente en este metodo, detalle a corregir), ademas determino el modo bloqueanteo o no del socket
*   en caso de ser bloqueante el socket se le va a setear un timeout de 30 segundos 
*   
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet 
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*   @param bloqueo: Determino si quiero que el socket este en modo bloqueante(true) o no bloqueante(false)
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*
*   @return err: respuesta del objeto TCPSocket
*/
int connectToServer(TCPSocket *socket, EthernetInterface *eth,const char *ipServer,int portServer,bool bloqueo,bool mostrarMsj){
    //--Variables--
    printf("===============connectToServer=============\n");
    int err = 0,count = 0;
    //socket->set_blocking(bloqueo); //  False -- 
    //if(bloqueo==false) socket->set_timeout(3000);
    if(mostrarMsj==true) printf("IpServer: %s\nPortServer:%d\n",ipServer,portServer);
    do{
        printf("Dentro del do-while: %d\n",count);
        err = socket->open(eth); // Hasta este punto mostrarMsj es true. Falta ver que es este err
        printf("Err en connectToServer: %d\n", err);
        if(mostrarMsj==true) printf("%s\r\n", (err==0 ? "Socket Abierto":"Error en la apertura del socket")); 
        if(err!=0){
            socket->close();
            fflush(stdout);
            return err;
        } 
        err = socket->connect(ipServer,portServer);
        
        if(mostrarMsj==true) printf("Intento de conexión al servidor: %d\r\n",count+1);
        if(mostrarMsj==true && count==2) printf("Error al conectar al servidor\n");
        if(err!=NSAPI_ERROR_OK){
            socket->close();
            wait_us(5000000);
            count++;
        }             
    }while(err!=NSAPI_ERROR_OK && count <3);
    fflush(stdout);
    printf("===============END: connectToServer=============\n");
    return err;
}


/**
*   @brief Metodo que implementa la conexion cliente tcp(eth+socket)
*
*   @param socket: Puntero a un socket de tipo TCP
*   @param eth: Puntero a la interfaz de ethernet de tipo EthernetInterface
*   @param ipServer: Ip del server al cual se quiere conectar
*   @param portServer: Puerto en el que esta escuchando el server
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*
*   @return Devuelve:
*                    0 si la operacion fue un exito
*                   -1 si fallo la conexion y configuracion del adaptador ethernet
*                   -2 si fallo la conexion con el servidor mediante TCP
*/
int connectionClient(TCPSocket* socket, EthernetInterface* eth, const char *ipServer,int portServer,bool mostrarMsj){ 
    if(mostrarMsj==true) printf("\n######### Cliente TCP iniciado ##########\n\r");

    if(connectionEthernet(eth, mostrarMsj)!=0) return -1;                                               // Conexion y Configuracion del cliente(molino) mediante EthernetInterface
    if(connectToServer(socket, eth,ipServer,portServer,false,mostrarMsj)!=NSAPI_ERROR_OK) return -2;    // Conexion con servidor mediante TCP
    return 0;
}

/**
*   @brief Metodo que implementa la conexion del adaptador Ethernet
*
*   @param eth: Puntero a la interfaz de ethernet de tipo EthernetInterface
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*
*   @return 0 si todo esta ok, sino devuleve un -1
*/
int connectionEthernet(EthernetInterface *eth,bool mostrarMsj){
    int statusEth;
    printf("===============connectionEthernet=============\n");
    //La linea de abajo es en caso de que haya que configurar el eth manualmente
    //if( NSAPI_ERROR_OK != net.set_network(staticIp,netMask,gateway)){ printf("Static IP setting Error\n");}    
    if(eth->get_connection_status()==NSAPI_STATUS_DISCONNECTED){ //Si el adaptador ethernet esta desconectado
        statusEth=eth->connect();
        printf("============ Dentro del primer if =================\n");
        printf("Status Eth: %d\n",statusEth);
        if(statusEth!=0){ // Si no tengo exito al conectar
            if(mostrarMsj==true)printf("Error de conexion en la interfaz eth\n");
            eth->disconnect();
        } 
        else if(statusEth==0 && mostrarMsj==true) printf("IP cliente: '%s'\n\r", eth->get_ip_address());
    }
    else if(eth->get_connection_status()==NSAPI_STATUS_GLOBAL_UP && mostrarMsj==true) printf("IP cliente: '%s' , if conection... Status Eth: %d\n\r", eth->get_ip_address(), statusEth);

    //printf("statusEth antes del ternario: %d\n", statusEth);
    statusEth= statusEth==0 ? 0:-1; //variable = (condicion) ? valor_si_true:valor_si_false;
    printf("RETURN: Status Eth: %d\n",statusEth); 
    printf("===============END:connectionEthernet=============\n");
    return statusEth;
}   

int connectionEthernet2(EthernetInterface *eth){
    nsapi_error_t statusEth = eth->connect();
    if (statusEth < 0) {
        printf("Error de conexion en la interfaz eth\n");
        eth->disconnect();
    }

    return statusEth;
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