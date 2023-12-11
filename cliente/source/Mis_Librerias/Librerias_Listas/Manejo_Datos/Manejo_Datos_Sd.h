#ifndef MANEJO_DATOS_SD_H
#define MANEJO_DATOS_SD_H

#include "mbed.h"
#include <fstream>
#include <string>
#include "Manejo_Archivos.h"
#include "./main.h"

void saveDataMemorySd(const char *,char *,bool);
void extractDataMemory(fstream *,const char *,string *,int);
void dataFormat(Dato *,string *);
void deleteData(fstream *,const char*);

#endif