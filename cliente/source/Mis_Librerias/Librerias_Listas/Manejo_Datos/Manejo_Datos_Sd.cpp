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
#include "Mutex.h"
#include "Thread.h"
#include "mbed_retarget.h"
#include <cstdio>
#include <fstream>
#include <string>
#include <ios>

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
*   @brief Metodo que extrae una linea de dato de un archivo y elimina los datos extraidos del archivo cada cierta nro de datos extraidos
*
*   @param f1: Puntero a fichero fstream que contiene el archivo
*   @param fileName: Nombre del archivo que incluye la ruta dodne esta alojado ej "lfs/directorio/miArchivo.txt"  
*   @param linea: Puntero a variable string que va a contener el dato extraido
*   @param nroUpdate: Nro que indica cada cuantos nro de vuetlas de bucle o datos extraidos quiero eliminar los datos previamente extraidos del archivo dejando solo los datos que aun no se extrajeron
*   
*   @return 0: Todo ok - 1: No hay nada para enviar
*/
int extractDataMemory(fstream *f1,const char * fileName,string *linea,int nroUpdate){
    static int cont=0,posAux=0;
    // printf("posAux = %d\n", posAux);
    linea->clear(); 
    if(!f1->eof() && sizeFile(f1)>0){ //Si no estoy en el final de archivo y el tamaño del archivo es mayor a cero
        posAux=(int)(posAux)<0 ? 0: posAux;
        f1->seekg(posAux, f1->beg);  
        getline(*f1,*linea);         //Si aplico getline a un archivo que no tiene nada, esto me genera error
        posAux=f1->tellg();        
    }
    if((int)(posAux)==-1 || f1->eof()){ //Medida de seguridad
        f1->close();
        deleteFile(fileName, false);
        *f1=openFile(fileName, false); //TECNICAMENTE PODRIA COMENTAR ESTA LINEA
        posAux=0; //Reseto la posicion actual del cursor para evitar errores
        cont=0; //Reseteo contador
        return 1;
    }
    //--Cada cierta cantidad de vueltas(cont3) actualizo el archivo de "bufferOriginal" elimnando los datos enviados--
    cont++;
    if(cont>=nroUpdate){
        printf("Entrando a 'borrar' data\n");
        if((int)(posAux)>=0) deleteData(f1,fileName);           
        posAux=0; //Reseto la posicion actual del cursor para evitar errores
        cont=0;
    }
    return 0;
}




/**
*   @brief Metodo que extrae una linea de dato de un archivo y elimina los datos extraidos del archivo cada cierta nro de datos extraidos
*
*   @param f1: Puntero a fichero fstream que contiene el archivo (creo que tiene que estar abierto)
*   @param fileName: Nombre del archivo que incluye la ruta dodne esta alojado ej "lfs/directorio/miArchivo.txt"  
*   @param linea: Puntero a variable string que va a contener el dato extraido
    @return bytesRestantes: int que dicta si el archivo tiene datos pendientes o no (si es 0 no hay mas datos, sino hay)
*/
int extraerDatosPendientes(fstream* f1, const char* fileName, string* linea) {
    // posAux es variable static i.e. se conserva entre llamadas. 
    // Su proposito es ir avanzando por el archivo y guardar esa posicion
    static int posAux=0;

    // variable de cuantos bytes quedan para llegar al final
    //i.e. nos indica si quedan datos pendientes
    int bytesRestantes = 0;

    // Limpiamos el buffer de linea
    linea->clear();
    if(!f1->eof() && sizeFile(f1)>0) {
        //Caso no estoy en el final de archivo y el tamaño del archivo es mayor a cero
        // veo si el posAux no es negativo
        posAux=(int)(posAux)<0 ? 0: posAux;
       
        f1->seekg(posAux, f1->beg); //Muevo el puntero a posAux + inicio
        getline(*f1,*linea);        //levanto la linea a linea
        posAux=f1->tellg();         //guardo en posAux la nueva pos
    }

    //calculamos cuanto nos queda hasta el final
    bytesRestantes = sizeFile(f1) - posAux;
    // printf("bytesRestantes: %d\n", bytesRestantes);

    if((int)(posAux) <= 0 || f1->eof() || bytesRestantes==0) { 
        //Caso de fin de archivo
        //posAux puede ser neegativo cuando hay un error, las razones de ese error varian,
        //pero se dan cuando tellg falla ya sea por
        // - eof, - estado_error, 
        //a nuestros fines practicos, aca se borrar el archivo por lo que eh

        // printf("Borrando archivo de datos pendientes...\n");
        // printf("d");

        //cerramos el archivo y lo elimanmos
        f1->close();
        deleteFile(fileName, false);
        //luego lo volvemos a crear
        *f1=openFile(fileName, false); //TECNICAMENTE PODRIA COMENTAR ESTA LINEA
        posAux=0; //Reseto la posicion actual del cursor para evitar errores
        // cont=0; //Reseteo contador
        return bytesRestantes;
    }

    return bytesRestantes;
}

// int consumirLineas(fstream* f1, const char* fileName, string* linea) {
//     return 0;
// }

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
    *dataFormatted+=" c";
    *dataFormatted+=" | ";
    *dataFormatted+=MiDato->id;
    *dataFormatted+=" | ";
    *dataFormatted+=MiDato->nroSeriaPlaca;
    *dataFormatted+=" | ";
    *dataFormatted+=fechaArranque;
    *dataFormatted+=" | ";
    *dataFormatted+=fechaError;
    
    fflush(stdout);
}


/**
*   @brief Metodo que actualiza un archivo conservando los datos desde donde se este parado con el cursor
*          hasta el final del archivo, todos los datos que esten antes del cursor se eliminan, ademas implementa
*          refresca el wachdog en cada dato elimina para asegurarse el renicio de la placa en caso de que se clave
*          mientras esta borrando
*
*   @param f1: Puntero a al arhcivo fstream
*   @param file: Ruta en formato de caracteres al nombre del archivo que maneja f1 ej: "lfs/prueba.txt"
*/
void deleteData(fstream *f1,const char* file){
    
    // sd_mutex.lock();
    // variables prueba
    int pasadas = 0;
    //--Variables--
    const char *fileAux="lfs/tmpDeleteData.txt";
    fstream f2=openFile(fileAux,false);
    string linea;
    Watchdog &watchdog = Watchdog::get_instance();      //! Obtengo instancia de watchdog
    int tamano_archivo = sizeFile(f1);
    printf("SizeFile = %d\n", tamano_archivo);
    while(sizeFile(f1)>0 && !f1->eof()){
        pasadas++;
        printf("Pasada numero: %d\n", pasadas);
        
        Watchdog::get_instance().kick(); //Refresco watchdog
        // printf("watchdog refrescado delete data\n%s\n",linea.c_str());
        
        linea.clear();
        getline(*f1,linea);
        if(linea.size()>=80)f2 << linea.c_str()<<"\n"; //Copio el dato si su tamaño es mayor a un numero determinado para evitar datos basura
        fflush(stdout);
        //--Si llego al final del archivo--
        if(f1->eof()){ 
            f1->close();
            f2.close();
            deleteFile(file, false);
            renameFile(fileAux,file ,false);
            *f1=openFile(file, false);
            printf("Se llegó al final del archivo en Delete\n");
            return;
        }
    }
    tamano_archivo = sizeFile(f1);
    printf("SizeFile = %d\n", tamano_archivo);
    f2.close();
    // sd_mutex.unlock();
}

///// Voy a hacer como un "Submodulo" donde los ficheros y nombre de archivos
const char *filenameSdBuffer = "lfs/bufferDatos.txt";

fstream openSdBuffer(bool mostrarMsj) {
    fstream fich = openFile(filenameSdBuffer, mostrarMsj);
    return fich;
} 


void estimateSdBuffer(int pos) {
    fstream fSdBuffer = openFile(filenameSdBuffer, false);

    int size = sizeFile(&fSdBuffer);
    int ultra_size = size-pos;
    printf("Entre %d y %d datos\n", ultra_size/120, ultra_size/114);
    fSdBuffer.close();
}

int saveDataSdBuffer(std:: string linea) {
    fstream fSdBuffer = openSdBuffer(false);

    if (!fSdBuffer.is_open()) {
        printf("Error al abrir el archivo al guardar\n");
        return -1;
    }

    char bufferUltimoDato[linea.size()+1]; //el +1 es porque sino se pone fea la string
    std::strncpy(bufferUltimoDato, linea.c_str(), sizeof(bufferUltimoDato));
    // printf("Guardando %s :) \n", bufferUltimoDato);
    printf("-G-");
    fSdBuffer.seekg(0,fSdBuffer.end);
    fSdBuffer << bufferUltimoDato <<'\n';
    fSdBuffer.close();
    return 0;

}





const char* filenamePosAux = "lfs/posAux.txt";

int savePosAux(int pos) {
    //esas flags permiten pisar el dato y crear el archivo si no existe
    std::fstream filePos(filenamePosAux,  std::ios::out | std::ios::trunc);

    if (!filePos.is_open()) {
        printf("Error al abrir el archivo de posAux\n");
        return -1;
    }
    filePos << pos;
    filePos.close();
    printf("Posicion guardada %d\n", pos);
    return 0;
}

int restorePosAux() {
    /*Desastre de ifs*/

    int nuevaPos = 0;
    std::ifstream filePos(filenamePosAux);
    if (!filePos.is_open()) {
        printf("No se puedo restaurar la pos, defaulteando a 0 \n");
        return nuevaPos;
    }
    if (filePos >> nuevaPos) { //lo pones asi por si hay error
        printf("Restaurado Nueva pos: %d\n", nuevaPos);
        filePos.close();
        return nuevaPos;
        
    } else {
        printf("Erroraso, defaultando a 0\n");
    }
    filePos.close();
    return 0;
}


#include "mbed.h"
DigitalOut led_azul(PTB21);

int extractSdBuffer(string *linea,int nroUpdate){

    /*Si es la primera vez que se ejecuta, restauramos el glob_posAux
    al valor que tenemos guardado.
    Lo inicializo en -10 porque es demasiado arbitrario
    */
    static int cont=0, glob_posAux=-10;

    if (glob_posAux==-10) {
        glob_posAux = restorePosAux();
        // estimateSdBuffer(glob_posAux);
    }
    // printf("glob_posAux = %d\n", glob_posAux);
    fstream f1 = openSdBuffer(false);
    linea->clear(); 
    if(!f1.eof() && sizeFile(&f1)>0){ //Si no estoy en el final de archivo y el tamaño del archivo es mayor a cero
        led_azul = 1;

        glob_posAux=(int)(glob_posAux)<0 ? 0: glob_posAux;
        f1.seekg(glob_posAux, f1.beg);  
        getline(f1,*linea);         //Si aplico getline a un archivo que no tiene nada, esto me genera error
        glob_posAux=f1.tellg();
        // int err = savePosAux(glob_posAux);   
        cont++;     
        f1.close();
        led_azul = 0;

    }
    if((int)(glob_posAux)==-1 || f1.eof()){ 
        printf("Borrando el archivo buffer\n");
        f1.close();
        deleteFile(filenameSdBuffer, false);

        glob_posAux=0; 
        savePosAux(glob_posAux);
        cont=0; //Reseteo contador
        return 1;
    }
    
    if(cont>=nroUpdate){
        /*Cada X vueltas, guardamos la posicion auxiliar
        Lo hacemos cada
        */
        printf("Entrando a guardan la posAux\n");
        if((int)(glob_posAux)>=0) {
            int err = savePosAux(glob_posAux);
            //no hago nada con el err
            // estimateSdBuffer(glob_posAux);
        };           
        cont=0;
    }

    return 0;
}


#include <vector>
#include <string>

/* Listar archivos en lfs
Devuelve un vector para iterar sobre estos archivos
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

    std::sort(archivos.begin(), archivos.end()); // Orden alfabético por path completo
    return archivos;
}

/* El filename lo determinamos desde el main
que seria pasandole la hora nomas

*/
int guardarDatoEnArchivo(std:: string linea, std::string fileName) {
    // fstream fSdBuffer = openSdBuffer(false);
    std::string fullPath = "/lfs/" + fileName;  
    std::fstream ficheroBuffer(fullPath, std::ios::app);

    if (!ficheroBuffer.is_open()) {
        printf("Error al abrir el archivo al guardar\n");
        return -1;
    }
    Watchdog::get_instance().kick();

    char bufferUltimoDato[linea.size()+1]; //el +1 es porque sino se pone fea la string
    std::strncpy(bufferUltimoDato, linea.c_str(), sizeof(bufferUltimoDato));
    // printf("Guardando %s :) \n", bufferUltimoDato);
    printf("-G-");
    // fSdBuffer.seekg(0,fSdBuffer.end);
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

int levantarDatosPendientes(string *linea) {
    static int posAux = 0;
    static string fileName = "Este archivo no existe.txt";
    int err = 0; // err NO SE ESTA USANDO COMO TAL

    linea->clear();
    // intento abrir el archivo
    std::fstream archivoActual(fileName, std::ios::in);

    //si falla, es que no existe asi que me muevo a otro y reinicio posAux
    if (!archivoActual.is_open()) {
        std::vector<std::string> archivos = listarArchivos();
        if (!archivos.empty()) {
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
        
        return 1;
    }

    return err;
}


void mostrarEspacioLibre() {
    struct statvfs stats;
    
    printf("\n---- lfs ----\n");
    if (statvfs("/lfs", &stats) == 0) {
        uint64_t total = stats.f_blocks * stats.f_frsize;
        uint64_t libre = stats.f_bfree  * stats.f_frsize;

        printf("Espacio total: %llu bytes\n", total);
        printf("Espacio libre: %llu bytes\n", libre);
    } else {
        printf("Error al obtener espacio de /lfs\n");
    }


    printf("\n---- fat ----\n");
    if (statvfs("/fat", &stats) == 0) {
        uint64_t total = stats.f_blocks * stats.f_frsize;
        uint64_t libre = stats.f_bfree  * stats.f_frsize;

        printf("Espacio total: %llu bytes\n", total);
        printf("Espacio libre: %llu bytes\n", libre);
    } else {
        printf("Error al obtener espacio de /fat\n");
    }
}