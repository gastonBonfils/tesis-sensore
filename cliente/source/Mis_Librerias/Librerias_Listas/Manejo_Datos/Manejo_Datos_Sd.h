#include "mbed.h"
#include "Manejo_Archivos.h"
#include <fstream>

void saveDataMemorySd(const char *,const char *,const int,char *,bool);
void extractDataMemorySd(const char *,const char *,const int,string *,bool);
void dataFormat(float *,char *,int,char *);