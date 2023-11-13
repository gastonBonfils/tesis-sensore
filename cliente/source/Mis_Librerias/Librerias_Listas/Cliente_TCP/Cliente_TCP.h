#ifndef CLIENTE_TCP_H
#define CLIENTE_TCP_H
#include "mbed.h"
#include "EthernetInterface.h"

int connectToServer(TCPSocket* , EthernetInterface*,const char *,int,bool);
int connectionClient(TCPSocket* ,EthernetInterface* ,const char *,int,bool);
int sendData(TCPSocket *,char *,int );

#endif