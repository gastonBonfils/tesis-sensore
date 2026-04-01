/**
*   @file Manejo_Archivos.cpp
*   @brief  Operaciones para apertura, cierre, ..., etc para archivos con cierta seguridad
*   @details Libreria que implementa operaciones como escritura y demas en archivos siguiendo una serie de reglas para tener cierta robustes y evitar cometer errores a la hora de trabajar con los archivos
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/
#include "Manejo_Archivos.h"
#include <cstdio>
#include <cstring>
#include <string>

/**
*   @brief Metodo que renombra un archivo, dicho archivo debe estar cerrado para que la eliminacion sea exitosa
*
*   @param oldFilename: Cadena de caracteres que contiene la ruta con el nombre del archivo que se quiere renombrar, ejemplo: "fs/miArchivoARenombrar.txt"
*   @param newFilename: Cadena de caracteres que contiene la ruta con el nuevo nombre del archivo, ejemplo: "fs/miArchivoRenombrado.txt"
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void renameFile(const char *oldFilename,const char *newFilename,bool mostrarMsj){
    int err=rename(oldFilename,newFilename);
    if (mostrarMsj==true) printf("\n%s\n", (err<0 ? "Fallo al cambiar el nombre del archivo" : "Cambio de nombre exitoso"));
    fflush(stdout);
}

/**
*   @brief Metodo que elimina un archivo, dicho archivo debe estar cerrado para que la eliminacion sea exitosa
*
*   @param nombre: Cadena de caracteres que contiene la ruta con el nombre del archivo a eliminar, ejemplo: "fs/miArchivo.txt"
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void deleteFile(const char *nombre,bool mostrarMsj){
    int err=remove(nombre);
    if(mostrarMsj==true) printf("\n%s\n", (err<0 ? "Error al eliminar el archivo" : "Eliminacion Exitosa"));
    fflush(stdout);
}

/**
*   @brief: Metodo que determina el tamaño de un archivo
*   
*   @param *fich:Puntero al objeto de tipo fstream que contiene el archivo que se quiere determinar el tamaño, dicho fichero debe estar abierto
*
*   @return: Numero entenero que contiene el tamaño del archivo
*/
int sizeFile(fstream *fich){
    int posInicial=fich->tellg();
    fich->seekg (0, fich->end);
    int length = fich->tellg();
    fich->seekg (posInicial, fich->beg); //Devuelvo el cursor a donde estaba originalmente
    return length;
}

/**
*   @brief: Metodo que copia el contenido de un archivo en otro, este metodo NO es lo mismo  ni reemplaza al metodo"protocoloCopiararchivo"
*
*   @param *original: Puntero al objeto fstream que contiene el archivo que quiero copiar, dicho fichero debe estar abierto
*   @param *copia: Puntero al objeto fstream que contiene el archivo que va a contener los datos copiados, dicho fichero debe estar abierto
*/
void copyFile(fstream *original,fstream *copia){  
    int length=sizeFile(original);
    original->seekg(0,original->beg);  
    char * buffer = new char [length];
    memset(buffer,0,length);
    original->read(buffer,length);
    *copia << buffer;
    delete[] buffer; 
}

/**
*   @brief: Metodo que abre un archivo en modo lectura/escritura,en caso de que no exista lo crea y luego lo abre en modo lectura/escritura
*
*   @param fileName: Vector de caracteres que contiene la ruta con el nombre del archivo que quiero abrir, ejemplo: "fs/miArchivo.txt"
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*
*   @return Devuelve un objeto de tipo fstream ya con el archivo abierto en modo lectura/escritura
*/
fstream openFile(const char *fileName,bool mostrarMsj){
    if(mostrarMsj==true) printf("\nNombre del Archivo: %s\n",fileName);
    fstream fich(fileName,fstream::in | fstream::out);
    if(fich.good() && fich.is_open()){ if(mostrarMsj==true)printf("Archivo abierto\n"); } //Si esta abierto y existe
    else if(fich.good() && !fich.is_open()){ //Si existe y no esta abierto
        if(mostrarMsj==true) printf("Intentando abrir archivo...\n");
        fich.open(fileName,fstream::in | fstream::out);
        if(mostrarMsj==true) printf("%s\n",fich.is_open()? "Archivo Abierto Exitosamente":"Error en el intento de abrir el archivo\n");
    }
    else if(!fich.good()){ //Si no existe
        if(mostrarMsj==true) printf("El Archivo no existe\nCreando Archivo....\n");
        fich.open(fileName,fstream::out); //Creo el archivo
        fich.close();
        fich.open(fileName,fstream::in | fstream::out);
        if(mostrarMsj==true) printf("%s\n",fich.good()? "Archivo Creado y Abierto Exitosamente":"Error en el intento de crear y abrir el archivo\n");
    }
    else{ if(mostrarMsj==true) printf("Error Desconocido al intentar abrir el archivo\n");} 
    fflush(stdout);
    return fich;
}

/**
*   @brief Metodo que implementa un conjunto de reglas o pasos para copiar un archivo de forma segura
*   este metodo NO ES un sustituto del metodo "copiarArchivo" sino que lo usa para hacer la operacion de copiar un archivo a otro.
*   Luego de copiar un archivo en otro vuelve a dejar abiertos los abiertos.
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que contiene los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param nombreArchivoCopia: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos copiados a partir del original
*                              ejemplo: "fs/miArchivoCopia.txt"
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void protocolCopyFile(const char *nombreArchivoOriginal,const char *nombreArchivoCopia,bool mostrarMsj){
     //--Variables--
    fstream  fich1,fich3;

    fich1=openFile(nombreArchivoOriginal,mostrarMsj);
    fich3=openFile("fat/tmpProtocolCopyTmp2.txt",mostrarMsj);
    copyFile(&fich1,&fich3);

    //--Cierro ficheros por seguridad--
    fich3.close();
    fich1.close();

    //--Elimino la copia y renombro al archivo temporal con el nombre de la copia
    deleteFile(nombreArchivoCopia,mostrarMsj);
    rename("fat/tmpProtocolCopyTmp2.txt",nombreArchivoCopia);
    
    fflush(stdout);
}