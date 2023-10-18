#include "mbed.h"
#include <fstream>

void renombrarArchivo(const char *,const char *);
void borrarArchivo(const char *);
int tamArchivo(fstream *);
void copiaArchivo(fstream *,fstream *);
fstream abrirArchivo(const char *);
