#include "mbed.h"
#include "EthernetInterface.h"

int connectToServer(TCPSocket* , EthernetInterface*,const char*,int);
int conexionCliente(TCPSocket* ,EthernetInterface* ,const char *,int);
int sendData(TCPSocket* socket,float dataADC[]);
