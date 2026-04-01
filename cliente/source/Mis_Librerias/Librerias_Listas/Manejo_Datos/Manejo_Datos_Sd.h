#ifndef MANEJO_DATOS_SD_H
#define MANEJO_DATOS_SD_H

#include "mbed.h"
#include <fstream>
#include <string>
#include <vector>

#include "Manejo_Archivos.h"
#include "./main.h"

void saveDataMemorySd(const char *,char *,bool);
void guardarDatoEnBBDD(char *dato);

int extractDataMemory(fstream *,const char *,string *,int);
void dataFormat(Dato *,string *);
void deleteData(fstream *,const char*);




void controlFormat(Dato *MiDato, string *dataFormatted, char* fechaArranque, char* fechaError);

// mis funs!!!




std::vector<std::string> listarArchivos();
int guardarDatoEnArchivo(std:: string linea, std::string fileName);
int levantarDatosPendientes(string *linea);

void mostrarEspacioLibre();

#endif