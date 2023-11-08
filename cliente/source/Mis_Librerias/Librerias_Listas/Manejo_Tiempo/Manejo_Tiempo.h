#include "EthernetInterface.h"
#include "mbed.h"
#include "./main.h"
#include <fstream>
#include "./NTPClient.h"


void configInitDate(const char *,int,EthernetInterface *);
void getDate(char *);