#ifndef MANEJO_TIEMPO_H
#define MANEJO_TIEMPO_H

#include "EthernetInterface.h"
#include "mbed.h"
#include <fstream>
#include "./NTPClient.h"

void configInitDate(const char *,int,EthernetInterface *);
void getDate(char *);

#endif