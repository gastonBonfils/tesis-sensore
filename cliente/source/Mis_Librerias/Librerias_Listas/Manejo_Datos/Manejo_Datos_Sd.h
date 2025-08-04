#ifndef MANEJO_DATOS_SD_H
#define MANEJO_DATOS_SD_H

#include "mbed.h"
#include <fstream>
#include <string>
#include <vector>

#include "Manejo_Archivos.h"
#include "./main.h"

void saveDataMemorySd(const char *,char *,bool);
int extractDataMemory(fstream *,const char *,string *,int);
void dataFormat(Dato *,string *);
void deleteData(fstream *,const char*);

int extraerDatosPendientes(fstream* f1, const char* fileName, string* linea);
int extractDataMemoryParallel(fstream *,const char *,string *,int);


void controlFormat(Dato *MiDato, string *dataFormatted, char* fechaArranque, char* fechaError);

// mis funs!!!
void estimateSdBuffer(int pos=0);


void iniciarSdBuffer(const char* filename);

int saveDataSdBuffer(std:: string linea);

int extractSdBuffer(string *linea,int nroUpdate);

std::vector<std::string> listarArchivos();
int guardarDatoEnArchivo(std:: string linea, std::string fileName);
int levantarDatosPendientes(string *linea);

void mostrarEspacioLibre();

#endif