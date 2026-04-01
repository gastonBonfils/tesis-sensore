/**
*   @file Manejo_Datos_Sd.cpp
*   @brief Libreria para trabajar con los datos recogidos e interactuar con la memoria Sd
*   @details Esta libreria facilita la manipulacion del datos recogidos siguiendo una serie de reglas para mayor robustes a la hora de interctuar con la memoria SD
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/
#include "Manejo_Datos_Sd.h"
#include "Manejo_Archivos.h"
#include "Manejo_Tiempo.h"
#include "Mutex.h"
#include "Thread.h"
#include "mbed_retarget.h"
#include "mbed.h"
#include <cstdio>
#include <fstream>
#include <string>
#include <ios>
#include <vector>


DigitalOut led_azul(PTB21);

const char *nameBBDD = "fat/bbdd.txt";    

/**
*   @brief: Metodo que implementa un protocolo para guardar datos linea a linea al final de un archivo en una memoria sd
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param dato: Vector char del dato que quiero guardar
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void saveDataMemorySd(const char *nombreArchivoOriginal,char *dato,bool mostrarMsj){
    //--Variables--
    fstream  fich1;
    // char fechaActual[22];
    // getDateSinHora(fechaActual);
    //
    
    //--Abro los archivos--
    fich1=openFile(nombreArchivoOriginal,mostrarMsj);     
    fich1.seekg(0,fich1.end);                       
    // printf("pos pre: %d\n", (int)fich1.tellg());
    fich1<<dato<<'\n'; //El "\n" es mucho muy importante es para diferenciar un dato de otro con un salto de linea
    // printf("pos post: %d\n", (int)fich1.tellg());

    //--Tecnicamente no hace falta porque se llama a los destructores automaticamente pero por las dudas--
    fich1.close();
}

/** 
*   @brief Funcion que devuelve el porcentaje de espacio pendiente en la particion FAT
*   @return porcentaje: porcentaje
*/
int obtenerPorcentajeFAT() {
    // Timer timerFat;

    // timerFat.start();

    struct statvfs stats;
    int porcentaje = 0.0;
    if (statvfs("/fat", &stats) == 0) {
        uint64_t total = stats.f_blocks * stats.f_frsize;
        uint64_t libre = stats.f_bfree  * stats.f_frsize;

        porcentaje = total > 0 ? (libre * 100.0f / total) : 0;

        // printf("Espacio total: %llu bytes\n", total);
        // printf("Espacio libre: %llu bytes\n", libre);
        // printf("Porcentaje libre: %d %%\n", porcentaje);
    } else {
        printf("Error al obtener espacio de /fat\n");
    }

    // timerFat.stop();
    // printf("timerFat: %d ms\n", timerFat.read_ms());

    return porcentaje;

}

/** 
*   @brief Funcion que devuelve el porcentaje de espacio pendiente en la particion LFS
*   @return porcentaje: porcentaje
*/
int obtenerPorcentajeLFS() {
    Timer timerLfs;

    timerLfs.start();

    struct statvfs stats;
    int porcentaje = 0.0;
    if (statvfs("/lfs", &stats) == 0) {
        uint64_t total = stats.f_blocks * stats.f_frsize;
        uint64_t libre = stats.f_bfree  * stats.f_frsize;

        porcentaje = total > 0 ? (libre * 100.0f / total) : 0;

        // printf("Espacio total lfs: %llu bytes\n", total);
        // printf("Espacio libre lfs: %llu bytes\n", libre);
        // printf("Porcentaje libre lfs: %d %%\n", porcentaje);
    } else {
        printf("Error al obtener espacio de /lfs\n");
    }
    timerLfs.stop();
    printf("timerLfs: %d ms\n", timerLfs.read_ms());

    return porcentaje;
}

/**
*   @brief Metodo disponible solo dentro de esta biblioteca. Basicamente esta funcion convierte un
*          dato float a string con el nro de decimales desados, lo agrega a una variable string que se pasa por argumento de entrada
*          y a tambien agrega al string un separador " | " para separar los datos que se vayan poniendo en el string
*
*   @param dateFormatted: Puntero a string que va conetener el dato float convertido a string
*   @param dato: Dato tipo float que va a ser convertido a formato string y al argumento dateFormatted  de tipo string
*   @param formato: incluir en un string en que formato quiero el dato del snprintf ej: %.2f significa que quiero dos decimales
*   @param sizeBytes: Nro maximo de bytes que va a ocupar en formato char el dato
*/
void addDataChain(string *dateFormatted,float dato,const char *formato,int sizeBytes){
    char cadena[16];
    memset(cadena,0,sizeof(cadena));
    snprintf(cadena,sizeBytes,formato,dato);
    *dateFormatted+=cadena;
    *dateFormatted+=" | ";
}

/**
*   @brief Metodo que convierte un struct Dato a formato string
*
*   @param MiDato: Puntero a struct que contiene el dato al cual le quiero dar formato string
*   @param dataFormatted: Puntero a un string que va a contener el dato formateado
*/
void dataFormat(Dato *MiDato,string *dataFormatted){
    //string tmp;
    //--Compongo el vector string--
    *dataFormatted+=MiDato->id;
    *dataFormatted+=" | ";
    *dataFormatted+=MiDato->nroSeriaPlaca;
    *dataFormatted+=" | ";
    addDataChain(dataFormatted,MiDato->campoStandard,"%9.2f",10); //%7.2f: significa que va poner dos decimales y va a llenar hasta 7 espacios en blanco dependiendo de cuantos espacios ocupe el dato sin contar el .(eso creo)
    addDataChain(dataFormatted,MiDato->campoBueno,"%9.2f",10);  
    addDataChain(dataFormatted,MiDato->tempInterna,"%4.1f",6);
    addDataChain(dataFormatted,MiDato->descarga,"%9.2f",10);
    addDataChain(dataFormatted,(float)MiDato->nrpm,"%4.0f",6); 
    addDataChain(dataFormatted,(float)MiDato->statusSd,"%1.0f",3);
    addDataChain(dataFormatted,MiDato->voltBat,"%4.2f",6);  //No lo estoy usando actualmente
    *dataFormatted+=MiDato->fecha;

    if (dataFormatted->size() < 115) {
        // *dataFormatted+= " | ";
        dataFormatted->append(115 - dataFormatted->size(), ' ');  // Rellenar con '-'
    } else if (dataFormatted->size() > 115) {
        dataFormatted->resize(115);  // Recortar
    }
    fflush(stdout);
}

/**
*   @brief Metodo que convierte un struct Dato a formato string
*
*   @param MiDato: Puntero a struct que contiene el dato al cual le quiero dar formato string
*   @param dataFormatted: Puntero a un string que va a contener el dato formateado
    @param fechaArranque: buffer de string
    @param fechaError: buffer de string
*/
void controlFormat(Dato *MiDato, string *dataFormatted, char* fechaArranque, char* fechaError) {
    string porcentajeFat = "-";
    string porcentajeLfs = "-";
    string archivosPendientes = "-";

    if (MiDato->statusSd == 0) {
        // porcentajeFat = to_string(obtenerPorcentajeFAT());
        // porcentajeLfs = to_string(obtenerPorcentajeLFS());

        // Timer timerArchivos;
        // timerArchivos.start();
        std::vector<std::string> listaArchivosPendientes = listarArchivos();
        archivosPendientes = to_string(listaArchivosPendientes.size());
        // timerArchivos.stop();
        // printf("Tiempo en obtener archivos pendientes %d ms\n", timerArchivos.read_ms());
        // timerArchivos.reset();
    }

    *dataFormatted+=" c";
    *dataFormatted+=" | ";
    *dataFormatted+=MiDato->id;
    *dataFormatted+=" | ";
    *dataFormatted+=MiDato->nroSeriaPlaca;
    *dataFormatted+=" | ";
    *dataFormatted+=fechaArranque;
    *dataFormatted+=" | ";
    *dataFormatted+=fechaError;
    *dataFormatted+=" | ";
    *dataFormatted+=porcentajeFat;
    *dataFormatted+=" | ";
    *dataFormatted+=porcentajeLfs;
    *dataFormatted+=" | ";
    *dataFormatted+=archivosPendientes;

    if (dataFormatted->size() < 115) {
        // *dataFormatted+= " | ";
        dataFormatted->append(115 - dataFormatted->size(), ' ');  // Rellenar con '-'
    } else if (dataFormatted->size() > 115) {
        dataFormatted->resize(115);  // Recortar
    }

    
    fflush(stdout);
}





/**
*   @brief Función que lista los archivos pendientes en el /lfs
*           Estos se ordenan del mas viejo al mas nuevo 
*
*   @returns vector de archivos ordenados
*/
std::vector<std::string> listarArchivos() {
    std::vector<std::string> archivos;
    const char* basePath = "/lfs";

    DIR *dir = opendir(basePath);
    if (dir != NULL) {
        struct dirent *ent;
        while ((ent = readdir(dir)) != NULL) {
            if (strcmp(ent->d_name, ".") != 0 && strcmp(ent->d_name, "..") != 0) {
                std::string fullPath = std::string(basePath) + "/" + ent->d_name;
                archivos.push_back(fullPath);
            }
        }
        closedir(dir);
    } else {
        printf("No se pudo abrir el directorio.\n");
    }
    // Timer timing_sort;
    // timing_sort.start();
    std::sort(archivos.begin(), archivos.end()); // Orden alfabético por path completo
    // timing_sort.stop();
    // printf("Tiempo en sort: %d ms\n", timing_sort.read_ms());
    // timing_sort.reset();
    //el sort tarda 0ms (tiene sentido porque ordenas strings nomas y va en un orden extremo)


    return archivos;
}

/**
*   @brief Método que guarda una linea (un dato) en un archivo. En particular
*   se usa pasandole el fileName la fecha a guardar. De esta manera los datos
    se guardan agrupados por fecha.

    @param linea: string que se va a escribir en el archivo
    @param fileName: nombre del archivo a usar (usuarlmente una fecha)

    @returns err: valor de error (2025-08-04 no se usa)
*/
int guardarDatoEnArchivo(std:: string linea, std::string fileName) {
    // Path final del archivo
    std::string fullPath = "/lfs/" + fileName;  
    std::fstream ficheroBuffer(fullPath, std::ios::app);

    if (!ficheroBuffer.is_open()) {
        printf("Error al abrir el archivo al guardar\n");
        return -1;
    }
    // cuando habia muchos archivos, el watchdog apagaba la placa. Por lo que
    //este kick es medio bruto pero resuelve el problema
    Watchdog::get_instance().kick();

    char bufferUltimoDato[linea.size()+1]; //el +1 es porque sino se pone fea la string
    std::strncpy(bufferUltimoDato, linea.c_str(), sizeof(bufferUltimoDato));
    // printf("Guardando %s :) \n", bufferUltimoDato);
    printf("-G-");
    ficheroBuffer << bufferUltimoDato <<'\n';
    if (!ficheroBuffer.good()) {
        printf("Error al escribir en archivo\n");
        ficheroBuffer.close();
        return -2;
    }
    Watchdog::get_instance().kick();
    ficheroBuffer.close();
    return 0;

}

const int NO_HAY_DATOS_PENDIENTES = -1;
Timer timer;


/**
*   @brief Método que levanta una linea de los datos pendientes. 
    El funcionamiento exacto es asi:
    Tenemos dos variables static (que se preservan entre llamadas de funcion)
    (son como varibales pseudo-globales). 
    posAux: posicion auxiliar, es para guardar en que linea del archivo estamos
    filename: nombre del archivo, para guardar en que archivo estamos


    Si es la primera vez que se quiere levantar una linea, entonces va a 
    intentar abrir un archivo que no existe, por lo que va a entrar al if
    que agarra un nuevo archivo. Ese nuevo nombre se escribe en filename.

    Luego entramos al comportamiento normal que consiste en
    - abrir el archivo y mover el cursor
    - guardar la linea
    - actualizar posAux

    Ahora si llegamos a EOF, borramos ese archivo. filename va a quedar con un
    nombre de un archivo que no existe. Por lo que cuando intente abrirlo 
    en la proxima llamada, va ser un caso como el caso de primera ejecucion.


    @param linea: string donde se va a levantar la linea

    @returns err: valor de error (2025-08-04 no se usa)
*/
int levantarDatosPendientes(string *linea) {
    static int posAux = 0;
    static string fileName = "Este archivo no existe.txt";
    int err = 0; // err NO SE ESTA USANDO COMO TAL

    linea->clear();
    // intento abrir el archivo
    std::fstream archivoActual(fileName, std::ios::in);

    Watchdog::get_instance().kick(); //watchdog por las dudas

    //si falla, es que no existe asi que me muevo a otro y reinicio posAux
    if (!archivoActual.is_open()) {
        std::vector<std::string> archivos = listarArchivos();
        if (!archivos.empty()) {
            timer.start();
            // si hay archivos, entonces lo abro con el primero que lea
            fileName = archivos.back();  // o archivos[0]
            printf("Archivo levantado: %s\n", fileName.c_str());
            posAux = 0;
            fstream archivoActual(fileName, std::ios::in);
        } else {
            // printf("No hay archivos en el directorio.\n");
            return NO_HAY_DATOS_PENDIENTES;
        }
    }

    // este chequeo no deberia falla
    if (archivoActual.is_open() && !archivoActual.eof()) {
        led_azul = 1;
        posAux=(int)(posAux)<0 ? 0: posAux;
        //paro el cursor en posAux
        archivoActual.seekg(posAux, archivoActual.beg);  
        //obtengo la liena
        getline(archivoActual, *linea);
        //actualizo la pos del puntero
        posAux=archivoActual.tellg();
        archivoActual.close();
        led_azul = 0;
    }

    if((int)(posAux)==-1 || archivoActual.eof()){ 
        printf("Borrando el archivo buffer %s \n", fileName.c_str());
        archivoActual.close();
        deleteFile(fileName.c_str(), false);

        posAux=0; 
        timer.stop();
        
        printf("Tiempo en recorrer un archivo: %d ms\n", timer.read_ms());
        timer.reset();
        
        return 1;
    }

    return err;
}


/**
*   @brief Método que imprime el espacio libre de la sd. Es bastante lenta
*/
void mostrarEspacioLibre() {
    struct statvfs stats;

    printf("\n---- lfs ----\n");
    if (statvfs("/lfs", &stats) == 0) {
        uint64_t total = stats.f_blocks * stats.f_frsize;
        uint64_t libre = stats.f_bfree  * stats.f_frsize;

        float porcentaje = total > 0 ? (libre * 100.0f / total) : 0;

        printf("Espacio total: %llu bytes\n", total);
        printf("Espacio libre: %llu bytes\n", libre);
        printf("Porcentaje libre: %.2f %%\n", porcentaje);
    } else {
        printf("Error al obtener espacio de /lfs\n");
    }

    printf("\n---- fat ----\n");
    if (statvfs("/fat", &stats) == 0) {
        uint64_t total = stats.f_blocks * stats.f_frsize;
        uint64_t libre = stats.f_bfree  * stats.f_frsize;

        float porcentaje = total > 0 ? (libre * 100.0f / total) : 0;

        printf("Espacio total: %llu bytes\n", total);
        printf("Espacio libre: %llu bytes\n", libre);
        printf("Porcentaje libre: %.2f %%\n", porcentaje);
    } else {
        printf("Error al obtener espacio de /fat\n");
    }
}


