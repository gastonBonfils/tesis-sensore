#ifndef MANEJO_TIEMPO_H
#define MANEJO_TIEMPO_H

#include "EthernetInterface.h"
#include "mbed.h"
#include <fstream>
#include "./NTPClient.h"

int configInitDate(const char *,int,EthernetInterface *);
void getDate(char *);
void getDateSinHora(char *buffer);
std::string getDateSinHoraStr();
void conexionNtp(EthernetInterface *);

#endif