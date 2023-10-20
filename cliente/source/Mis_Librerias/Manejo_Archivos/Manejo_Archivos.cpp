#include "Manejo_Archivos.h"

/**
*   @brief Metodo que renombra un archivo, dicho archivo debe estar cerrado para que la eliminacion sea exitosa
*
*   @param oldFilename: Cadena de caracteres que contiene la ruta con el nombre del archivo que se quiere renombrar, ejemplo: "fs/miArchivoARenombrar.txt"
*   @param newFilename: Cadena de caracteres que contiene la ruta con el nuevo nombre del archivo, ejemplo: "fs/miArchivoRenombrado.txt"
*/
void renombrarArchivo(const char *oldFilename,const char *newFilename){
    int err=rename(oldFilename,newFilename);
    printf("%s\n", (err<0 ? "Fallo al cambiar el nombre del archivo" : "Cambio de nombre exitoso"));
    fflush(stdout);
}

/**
*   @brief Metodo que elimina un archivo, dicho archivo debe estar cerrado para que la eliminacion sea exitosa
*
*   @param nombre: Cadena de caracteres que contiene la ruta con el nombre del archivo a eliminar, ejemplo: "fs/miArchivo.txt"
*/
void borrarArchivo(const char *nombre){
    int err=remove(nombre);
    printf("%s\n", (err<0 ? "Error al eliminar el archivo" : "Eliminacion Exitosa"));
    fflush(stdout);
}

/**
*   @brief: Metodo que determina el tamaño de un archivo
*   
*   @param *fich:Puntero al objeto de tipo fstream que contiene el archivo que se quiere determinar el tamaño
*
*   @return: Numero entenero que contiene el tamaño del archivo
*/
int tamArchivo(fstream *fich){
    int posInicial=fich->tellg();
    fich->seekg (0, fich->end);
    int length = fich->tellg();
    fich->seekg (posInicial, fich->beg); //Devuelvo el cursor a donde estaba originalmente
    return length;
}

/**
*   @brief: Metodo que copia el contenido de un archivo en otro
*
*   @param *original: Puntero al objeto fstream que contiene el archivo que quiero copiar
*   @param *copia: Puntero al objeto fstream que contiene el archivo que va a contener los datos copiados
*/
void copiaArchivo(fstream *original,fstream *copia){  
    int length=tamArchivo(original);
    original->seekg(0,original->beg);  
    char * buffer = new char [length];
    original->read(buffer,length);
    *copia << buffer;
    delete[] buffer; 
}

/**
*   @brief: Metodo que abre un archivo en modo lectura/escritura,en caso de que no exista lo crea y luego lo abre en modo lectura/escritura
*
*   @param fileName: Vector de caracteres que contiene la ruta con el nombre del archivo que quiero abrir, ejemplo: "fs/miArchivo.txt"
*
*   @return Devuelve un objeto de tipo fstream ya con el archivo abierto en modo lectura/escritura
*/
fstream abrirArchivo(const char *fileName){
    printf("\nNombre del Archivo en comprobacion de archivo: %s\n",fileName);
    fstream fich(fileName,fstream::in | fstream::out);
    if(fich.good() && fich.is_open()) printf("Archivo abierto\n"); //Si esta abierto y existe
    else if(fich.good() && !fich.is_open()){ //Si existe y no esta abierto
        printf("Intentando abrir archivo...\n");
        fich.open(fileName,fstream::in | fstream::out);
        printf("%s\n",fich.is_open()? "Archivo Abierto Exitosamente":"Error en el intento de abrir el archivo\n");
    }
    else if(!fich.good()){ //Si no existe
        printf("El Archivo no existe\nCreando Archivo....\n");
        fich.open(fileName,fstream::out); //Creo el archivo
        fich.close();
        fich.open(fileName,fstream::in | fstream::out);
        printf("%s\n",fich.good()? "Archivo Creado y Abierto Exitosamente":"Error en el intento de crear y abrir el archivo\n");
    }
    else printf("Error Desconocido al intentar abrir el archivo\n"); 
    fflush(stdout);
    return fich;
}
