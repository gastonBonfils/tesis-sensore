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


void estimateSdBuffer() {
    fstream fSdBuffer = openFile(filenameSdBuffer, false);

    int size = sizeFile(&fSdBuffer);
    printf("Entre %d y %d datos\n", size/120, size/114);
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
    fSdBuffer << bufferUltimoDato <<'\n';
    fSdBuffer.close();
    return 0;

}



int deleteWithTruncate(std::streampos pos ) {
    printf("Pos en el trunc %d\n", (int)pos);
    int fd = open(filenameSdBuffer, O_RDWR);

    int err = ftruncate( fd,  pos);
    close(fd);

    return err;

}

int extractSdBuffer(string *linea,int nroUpdate){
    static int cont=0,posAux=0;
    // printf("posAux = %d\n", posAux);
    fstream f1 = openSdBuffer(false);
    linea->clear(); 
    if(!f1.eof() && sizeFile(&f1)>0){ //Si no estoy en el final de archivo y el tamaño del archivo es mayor a cero
        posAux=(int)(posAux)<0 ? 0: posAux;
        f1.seekg(posAux, f1.beg);  
        getline(f1,*linea);         //Si aplico getline a un archivo que no tiene nada, esto me genera error
        posAux=f1.tellg();        
    }
    if((int)(posAux)==-1 || f1.eof()){ //Medida de seguridad
        f1.close();
        deleteFile(filenameSdBuffer, false);
        // *f1=openFile(fileName, false); //TECNICAMENTE PODRIA COMENTAR ESTA LINEA
        posAux=0; //Reseto la posicion actual del cursor para evitar errores
        cont=0; //Reseteo contador
        return 1;
    }
    //--Cada cierta cantidad de vueltas(cont3) actualizo el archivo de "bufferOriginal" elimnando los datos enviados--
    cont++;
    if(cont>=nroUpdate){
        
        if((int)(posAux)>=0){
            f1.close();
            printf("Entrando a 'borrar' data\n");
            //  deleteData(f1,fileName);
            printf("Pre trun: ");
            estimateSdBuffer();
            int err_trunc = deleteWithTruncate(posAux);
            printf("Post trun: ");
            estimateSdBuffer();
            
             
        }           
        posAux=0; //Reseto la posicion actual del cursor para evitar errores
        cont=0;
    }
    return 0;
}



// // son cosas mas globales
// Mutex sdBuffer_mutex;
// const int ERR_SD_BUFFER_OCUPADO = -1;
// const int ERR_SD_BUFFER_VACIA = -2;

// fstream fSdBuffer;
// std::string sdBufferName;
// // const char
// void iniciarSdBuffer(const char * filename) {
//     fSdBuffer = openFile(filename, true);
//     sdBufferName = filename;

//     int size = sizeFile(&fSdBuffer);
//     printf("Archivo abierto. Entre %d y %d datos", size/120, size/114);
    
// }




// int saveDataSdBuffer(std:: string linea) {
//     if (!sdBuffer_mutex.trylock()) {
//         return ERR_SD_BUFFER_OCUPADO;
//     }

//     sdBuffer_mutex.lock();
//     std::fstream fSdBuffer(sdBufferName, std::ios::in | std::ios::out | std::ios::app);
//     char bufferUltimoDato[linea.size()+1]; //el +1 es porque sino se pone fea la string
//     std::strncpy(bufferUltimoDato, linea.c_str(), sizeof(bufferUltimoDato));
//     // printf("Guardando %s :) \n", bufferUltimoDato);
//     printf("-G-");
//     fSdBuffer << bufferUltimoDato <<'\n';
//     fSdBuffer.close();
//     sdBuffer_mutex.unlock();
//     return 0;
// }


// int deleteWithTruncate(std::streampos pos ) {
//     printf("Pos en el trunc %d\n", (int)pos);
//     int fd = open(sdBufferName.c_str(), O_RDWR);
//     int err = ftruncate( fd,  pos);
//     close(fd);

//     return err;

// }

// int extractDataSdBuffer(string *linea,int nroUpdate){
//     static int contDelete=0,posAux=0;
   
//     linea->clear(); 
//     if (!sdBuffer_mutex.trylock()){
//         return ERR_SD_BUFFER_OCUPADO;
//     }
//     // printf("posAux = %d\n", posAux);

//     sdBuffer_mutex.lock();
//     //abro el fichero
//     std::fstream fSdBuffer(sdBufferName, std::ios::in | std::ios::out);

//     // si no estoy en fin de archivo, levanto un dato a getLine
//     if(!fSdBuffer.eof() && sizeFile(&fSdBuffer)>0){ //Si no estoy en el final de archivo y el tamaño del archivo es mayor a cero
//         posAux=(int)(posAux)<0 ? 0: posAux;
//         fSdBuffer.seekg(posAux, fSdBuffer.beg);  
//         getline(fSdBuffer,*linea);         //Si aplico getline a un archivo que no tiene nada, esto me genera error
//         posAux=fSdBuffer.tellg();        
//     }
//     if((int)(posAux)==-1 || fSdBuffer.eof()){ //Medida de seguridad
//         printf("Entrando a la 'medida de seguridad'\n");

//         fSdBuffer.close();
//         deleteFile(sdBufferName.c_str(), false);
        
//         // *f1=openFile(fileName, false); //TECNICAMENTE PODRIA COMENTAR ESTA LINEA
//         posAux=0; //Reseto la posicion actual del cursor para evitar errores
//         contDelete=0; //Reseteo contador
//         sdBuffer_mutex.unlock();
//         return ERR_SD_BUFFER_VACIA;
//     }
//     sdBuffer_mutex.unlock();

//         //--Cada cierta cantidad de vueltas(cont3) actualizo el archivo de "bufferOriginal" elimnando los datos enviados--
//     contDelete++;
//     if(contDelete>=nroUpdate){
        
//         if((int)(posAux)>=0) {
//             printf("Entrando a 'borrar' data\n");

//             // hiloDelete.start(deleteDataTask);
//             printf("Size antes del trunc %d \n",sizeFile(&fSdBuffer));
//             fSdBuffer.close();
//             int err_del = deleteWithTruncate( posAux);
//             printf("Resultado del truncate %d\n", err_del);
//             printf("Size post del trunc %d \n",sizeFile(&fSdBuffer));
//         }     

        
//         posAux=0; //Reseto la posicion actual del cursor para evitar errores
//         contDelete=0;
//     }

//     return 0;
// }

