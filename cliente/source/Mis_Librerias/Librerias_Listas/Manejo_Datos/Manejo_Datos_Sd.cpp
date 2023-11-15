#include "Manejo_Datos_Sd.h"
#include "Manejo_Archivos.h"
#include <cstdio>
#include <string>

/**
*   @brief: Metodo que implementa un protocolo para guardar datos en un sd, dicho protocolo se usa en general cuando hay un corte de internet
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param dato: Vector char del dato que quiero guardar
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void saveDataMemorySd(const char *nombreArchivoOriginal,char *dato,bool mostrarMsj){
    //--Variables--
    fstream  fich1,fich2;
    
    //--Abro los archivos--
    fich1=openFile(nombreArchivoOriginal,mostrarMsj);     
    fich1.seekg(0,fich1.end);                       
    fich1<<dato<<'\n'; //El "\n" es mucho muy importante es para diferenciar un dato de otro con un salto de linea

    //--Tecnicamente no hace falta porque se llama a los destructores automaticamente pero por las dudas--
    fich1.close();
}


/**
*   @brief: Metodo que implementa un protocolo para extraer un datos de una sd
*
*   @param nombreArchivoOriginal: Vector de caracteres que contiene la ruta con el nombre del archivo que va a contener los datos originales, ejemplo: "fs/miArchivo.txt"
*   @param linea: Puntero a string que va a contener el dato extraido 
*   @param mostrarMsj: Bandera para indicar si quiero(true) o no(false) que aparesca mensajes en la consola de si la operacion salio o no con exito
*/
void extractDataMemorySd(const char *nombreArchivoOriginal,string *linea,bool mostrarMsj){
    //--Variables--
    static int cont=-1;
    fstream f1,f2;

    //--Se abren los archivos y en caso de que no existan se crean
    f1=openFile(nombreArchivoOriginal,mostrarMsj); 
    f2=openFile("fs/tmp1.txt",mostrarMsj); 
    if(sizeFile(&f1)<2){
        f1.close();
        f2.close();
        return; //Esto me indica que en realidad no hay datos para enviar
    } 
    
    f1.seekg(0,f1.beg);
    getline(f1,*linea); //Obtengo dato

    //Guardo una copia del dato en un buff temporal para que no se pierda porque voy a seguir usando a "*linea" en la siguientes lineas
    char bufferDato[linea->size()];
    memset(bufferDato,0,sizeof(bufferDato));            //Limpieza del buffer previametne creado
    strncat(bufferDato, linea->c_str(), linea->size());
    
    //--Copio todos los datos en otro archivo copia menos la linea que acabo de extraer de esa manera elimino el dato que quiero enviar de los registros de buffer
    while (f1.eof()!=true){ //Si no llego al final y el tamaño del archivo es distinto de cero(no tiene sentido copiar un archivo vacio)
        //printf("vuelta\n");
        linea->clear();
        getline(f1,*linea); //Obtengo dato
        if(f1.eof() && linea->size()>10) f2 << linea->c_str(); //Si llego al final del archivo y el dato es mayor a cierto tamaño no le pongo el salto de linea
        else if(linea->size()>10) f2 << linea->c_str()<<"\n"; //Si NO llego al final del archivo y el dato es mayor a cierto tamaño, no le pongo el salto de linea
    }

    //--Cierro Archivos(Tecnicamente no hace faltan los destructores pero por las dudas)--
    f1.close();
    f2.close();
    deleteFile(nombreArchivoOriginal,mostrarMsj);
    renameFile("fs/tmp1.txt",nombreArchivoOriginal,mostrarMsj);

    linea->clear();
    *linea=bufferDato; //Reasigno el dato extraido para que pueda ser usadao en el main por el puntero
}

void addZeros(int tamMax,string *tmp){
    int nroCeros=tmp->size()-tamMax,cont=0;
    while(cont<nroCeros){
        cont++;

    }
}

/**
*   @brief Metodo disponible solo dentro de esta biblioteca. Basicamente esta funcion convierte un
*          dato float a string con el nro de decimales desados y lo agrega a una variable string que se pasa por argumento de entrada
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
    addDataChain(dataFormatted,MiDato->campoStandard,"%7.2f",9); //%7.2f: significa que va poner dos decimales y va a llenar hasta 7 espacios en blanco dependiendo de cuantos espacios ocupe el dato sin contar el .(eso creo)
    addDataChain(dataFormatted,MiDato->campoBueno,"%7.2f",9);  
    addDataChain(dataFormatted,MiDato->tempInterna,"%4.1f",6);
    addDataChain(dataFormatted,MiDato->descarga,"%7.2f",9);
    addDataChain(dataFormatted,(float)MiDato->nrpm,"%4.0f",6); 
    addDataChain(dataFormatted,(float)MiDato->statusSd,"%1.0f",3);
    //addDataChain(dataFormatted,MiDato->voltBat,"%1i",2);  //No lo estoy usando actualmente
    *dataFormatted+=MiDato->fecha;
    fflush(stdout);
}

