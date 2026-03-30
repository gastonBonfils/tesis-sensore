#ifndef CLIENTE_TCP_H
#define CLIENTE_TCP_H
#include "mbed.h"
#include "EthernetInterface.h"
#include "main.h"

int connectToServer(TCPSocket* , EthernetInterface*,const char *,int,bool,bool);
int connectionClient(TCPSocket* ,EthernetInterface* ,const char *,int,bool);
int connectionEthernet(EthernetInterface *,bool );
int connectionEthernet2(EthernetInterface *);
int sendData(TCPSocket *,char *,int );
//int sendData(TCPSocket *,Dato ,int );

#endif